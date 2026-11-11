import json, sys, re, difflib
from faster_whisper import WhisperModel
script = open('script.txt').read().split()
m = WhisperModel('base.en', device='cpu', compute_type='int8')
import subprocess, numpy as np
raw=subprocess.run(['ffmpeg','-v','error','-i','audio/vo.wav','-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout
audio=np.frombuffer(raw,dtype=np.float32)
segs, _ = m.transcribe(audio, word_timestamps=True, initial_prompt=' '.join(script))
hw = [w for s in segs for w in s.words]
norm = lambda s: re.sub(r'[^a-z]', '', s.lower())
a = [norm(w) for w in script]; b = [norm(w.word) for w in hw]
out = [None]*len(script)
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b).get_opcodes():
    if tag == 'equal':
        for k in range(i2-i1): out[i1+k] = (hw[j1+k].start, hw[j1+k].end)
    elif i2 > i1:
        s = hw[j1].start if j1 < len(hw) and j2 > j1 else None
        e = hw[j2-1].end if j2 > j1 else None
        if s is None:
            s = out[i1-1][1] if i1 else 0; e = hw[j1].start if j1 < len(hw) else s+0.3*(i2-i1)
        n = i2-i1
        for k in range(n): out[i1+k] = (s+(e-s)*k/n, s+(e-s)*(k+1)/n)
words = [{'w': w, 's': round(s,3), 'e': round(e,3)} for w,(s,e) in zip(script,out)]
open('timeline.js','w').write('window.WORDS = '+json.dumps(words)+';\n')
print(' '.join(f"{x['w']}@{x['s']}" for x in words))
