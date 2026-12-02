# Builds the pause-trimmed edit: finds real silences inside long gaps between words,
# keeps ~0.14 s of air on each side, and writes:
#   media/full/edl.json      kept source segments [[start, end], ...]
#   words_full.js            corrected words remapped to output time
import json, subprocess, re, numpy as np
SRC = 'media/full/a16.wav'
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', SRC, '-f', 'f32le', '-'], capture_output=True).stdout
a = np.frombuffer(raw, dtype=np.float32); SR = 16000
win = 320  # 20 ms
rms = np.sqrt(np.convolve(a * a, np.ones(win) / win, mode='same') + 1e-12)
db = 20 * np.log10(rms)
speech_db = np.percentile(db[db > -60], 90)
thr = speech_db - 30
W = json.load(open('media/full/words.json'))
DUR = len(a) / SR
PAD, MIN_CUT = 0.14, 0.22

cuts = []
for p, n in zip(W, W[1:]):
    if n['s'] - p['e'] < 0.45: continue
    lo, hi = int((p['e'] - 0.25) * SR), int((n['s'] + 0.25) * SR)
    quiet = db[lo:hi] < thr
    # longest quiet run inside the window
    best, cur, start = (0, 0), 0, 0
    for i, q in enumerate(quiet):
        if q:
            if cur == 0: start = i
            cur += 1
            if cur > best[1] - best[0]: best = (start, start + cur)
        else: cur = 0
    s = (lo + best[0]) / SR + PAD; e = (lo + best[1]) / SR - PAD
    if e - s >= MIN_CUT: cuts.append((round(s, 3), round(e, 3)))

keep, t = [], 0.0
for s, e in cuts: keep.append([t, s]); t = e
keep.append([t, DUR])
json.dump(keep, open('media/full/edl.json', 'w'))
removed = sum(e - s for s, e in cuts)
print(f'{len(cuts)} cuts, removed {removed:.2f}s, new duration {DUR - removed:.2f}s')

def remap(x):
    out = 0.0
    for s, e in keep:
        if x < s: return out
        if x <= e: return out + (x - s)
        out += e - s
    return out

# text fixes + merge split tokens
fix = {'GU': 'GEO', 'AU': 'AEO', 'Up4': 'Upwork'}
words = []
for w in W:
    txt = w['w']
    if (txt.startswith('-') or txt.startswith('.')) and words:
        words[-1]['w'] += txt; words[-1]['e'] = w['e']; continue
    txt = fix.get(txt, txt)
    words.append({'w': txt, 's': w['s'], 'e': w['e']})
for w in words:
    w['w'] = w['w'].replace('A-B', 'A/B')
    w['s'] = round(remap(w['s']), 3); w['e'] = round(remap(w['e']), 3)
open('words_full.js', 'w').write('window.WORDS=' + json.dumps(words) + ';\nwindow.OUT_DUR=' + str(round(DUR - removed, 3)) + ';\n')
print(' '.join(x['w'] for x in words))
