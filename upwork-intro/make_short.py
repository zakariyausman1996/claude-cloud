"""Build the 60-second cut of the full edit.

Times are in the full edit's own timeline (words_full.js / media/full/voice.wav).
Writes:
  cut60.json              segment map for full.html (injected as window.CUT by render_full.js short)
  media/full/voice60.wav  the cut audio
"""
import json, re, subprocess, numpy as np

SR = 48000
VOICE, OUT_WAV = 'media/full/voice.wav', 'media/full/voice60.wav'
# caption punctuation where a join changes the sentence (keyed by word start time)
FIX = {'27.84': 'industries.', '49.48': 'AEO,', '69.66': 'end-to-end,', '76.72': 'website.', '89.88': 'now,'}
HOLD = 0.40          # freeze on the end card after "Thank you"
FADE = 0.008         # click-free joins

# (start, end, options) -- every boundary sits in measured silence (see the RMS check in the session)
SEGS = [
    (0.45, 7.80, {}),                                   # ChatGPT 1.2B ... Google AI Mode every month.
    (13.80, 21.99, {'cross': 1, 'off': 0.16}),          # So when your customer asks AI ... Hi ... 8 years ... industry.
    (22.24, 28.70, {'spread': (26.00, 33.15)}),         # I help businesses ... I work with big companies in different industries,
    (33.24, 50.015, {}),                                # Right now ... 50+ regions. Here is what I have to offer ... GEO and AEO
    (52.005, 55.20, {'ramp': 0.3}),                     # technical SEO for large-scale or small-scale websites,
    (62.78, 65.49, {'ramp': 0.7}),                      # as well as SEO reporting dashboards.
    (66.18, 70.295, {'cross': 1, 'off': 0.06}),         # I'll make the plan ... full responsibility end-to-end
    (74.855, 77.32, {'cross': 1, 'off': 0.05}),         # whether you're a small business or a big website,
    (83.30, 90.40, {'cross': 1, 'off': 0.10}),          # So send me a message ... where you stand now
    (91.99, 93.85, {'ramp': 0.3}),                      # whether AI recommends you.
    (96.65, 97.25, {'cross': 1, 'off': 0.13}),          # Thank you.
]


def load(path, sr):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def silent_runs(a, sr, lo, hi, thr=-45, win=0.02, hop=0.005):
    ts = np.arange(lo, hi, hop)
    n = int(win * sr)
    db = np.array([20 * np.log10(np.sqrt(np.mean(a[max(0, int(t * sr) - n // 2):int(t * sr) + n // 2] ** 2)) + 1e-9) for t in ts])
    runs, st = [], None
    for t, q in zip(ts, db < thr):
        if q and st is None: st = t
        if not q and st is not None: runs.append((st, t)); st = None
    if st is not None: runs.append((st, ts[-1]))
    return runs


def main():
    a = load(VOICE, SR)
    # shorten pauses over 0.3 s inside each kept piece to ~0.22 s
    pieces = []
    for s, e, opt in SEGS:
        cur = s
        for r0, r1 in silent_runs(a, SR, s + 0.1, e - 0.1):
            if r1 - r0 > 0.30:
                mid0, mid1 = r0 + 0.11, r1 - 0.11
                pieces.append([cur, mid0, {**opt, 'seg_end': e} if cur == s else {}])
                cur = mid1
        pieces.append([cur, e, {**opt, 'seg_end': e} if cur == s else {}])

    # overlay time map (in full-edit time): list of [tv0, tv1, to0, to1]; identity elsewhere
    warps, prev_to = [], None
    for i, (s, e, opt) in enumerate(pieces):
        if 'ramp' in opt and prev_to is not None:
            d = opt['ramp']; warps.append([s, s + d, prev_to, s + d])
        if 'off' in opt:
            warps.append([s, s + 0.45, s + opt['off'], s + 0.45])
        if 'spread' in opt:
            k0, k1 = opt['spread']; warps.append([k0, opt['seg_end'], k0, k1])  # the whole segment tail, across any pause trims
        prev_to = e
        for w in warps:
            if w[0] <= e <= w[1]: prev_to = w[2] + (w[3] - w[2]) * (e - w[0]) / (w[1] - w[0])

    # 60 s timeline
    segs, T = [], 0.0
    for i, (s, e, opt) in enumerate(pieces):
        last = i == len(pieces) - 1
        segs.append({'A': round(T, 4), 'a': s, 'b': e + (HOLD if last else 0), 'cross': bool(opt.get('cross'))})
        T += e - s + (HOLD if last else 0)
    # overlay time at the end of each piece (for the crossfade ghost)
    def ov(tv):
        for w in warps:
            if w[0] <= tv <= w[1]: return w[2] + (w[3] - w[2]) * (tv - w[0]) / (w[1] - w[0])
        return tv
    for i, sg in enumerate(segs):
        sg['ghost'] = round(ov(pieces[i - 1][1]), 4) if i and sg['cross'] else None

    # jump-cut zoom parity: every new join + the original trims that survive inside a piece
    keep = json.loads(re.search(r'window\.KEEP\s*=\s*(\[.*?\]);', open('edl_full.js').read(), re.S).group(1))
    orig, t = [], 0
    for s0, e0 in keep[:-1]: t += e0 - s0; orig.append(t)
    joins = [sg['A'] for sg in segs[1:]]
    cuts = list(joins)
    for sg in segs:
        for c in orig:
            if sg['a'] + 0.05 < c < sg['b'] - 0.05:
                x = sg['A'] + (c - sg['a'])
                if min(abs(x - j) for j in joins) > 0.4: cuts.append(x)  # two zoom flips this close would flicker
    spoken = [[s0, e0 + (HOLD if k == len(SEGS) - 1 else 0)] for k, (s0, e0, _) in enumerate(SEGS)]  # captions: whole words inside these
    json.dump({'segs': segs, 'spoken': spoken, 'fix': FIX, 'warps': [[round(x, 4) for x in w] for w in warps], 'cuts': sorted(round(c, 4) for c in cuts), 'dur': round(T, 4)},
              open('cut60.json', 'w'), indent=1)

    # audio: slice, fade each join, concatenate, pad the end hold with silence
    f = int(FADE * SR); ramp = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, f))
    out = []
    for s, e, _ in pieces:
        x = a[int(s * SR):int(e * SR)].copy()
        x[:f] *= ramp; x[-f:] *= ramp[::-1]
        out.append(x)
    out.append(np.zeros(int(HOLD * SR), np.float32))
    y = np.concatenate(out)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_s16le', OUT_WAV], input=y.tobytes(), check=True)
    print(f'{len(pieces)} pieces, {len(cuts)} zoom cuts, duration {T:.2f}s -> cut60.json, {OUT_WAV}')
    for p in pieces: print(f'  {p[0]:7.3f} - {p[1]:7.3f}  ({p[1]-p[0]:.2f}s) {({k: v for k, v in p[2].items() if k != "seg_end"}) or ""}')
    print('  overlay warps:', warps)


if __name__ == '__main__':
    main()
