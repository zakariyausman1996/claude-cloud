"""Validate each voice line: transcribe with Whisper small.en and diff against the script."""
import re, difflib, sys
from faster_whisper import WhisperModel
src = open("voice.py").read(); L = eval(src[src.index("SCENES = ") + 9:src.index("\n# spoken")])
L = [x[0] if isinstance(x, tuple) else x for x in L]
clean = lambda s: re.sub(r"\[([^\]]+)\]\(/[^)]*/\)", r"\1", s).replace("...", "")
norm = lambda s: re.sub(r"[^a-z0-9% ]", " ", s.lower().replace("-", " ")).split()
m = WhisperModel("small.en", device="cpu", compute_type="int8")
VOCAB = "Ahrefs, OAI-SearchBot, GPTBot, Cloudflare, nosnippet, data-nosnippet, Gemini, LLMs.txt, Zyppy, Mayo Clinic, schema, listicles, glycinate."
idx = map(int, sys.argv[1:]) if len(sys.argv) > 1 else range(len(L))
for i in idx:
    segs, _ = m.transcribe(f"build/s{i}.wav", beam_size=5, initial_prompt=VOCAB)
    heard = " ".join(s.text.strip() for s in segs)
    a, b = norm(clean(L[i])), norm(heard)
    sm = difflib.SequenceMatcher(None, a, b)
    diffs = [(" ".join(a[i1:i2]), " ".join(b[j1:j2])) for op, i1, i2, j1, j2 in sm.get_opcodes() if op != "equal"]
    print(f"{i:2d} {sm.ratio():.2f}", "OK" if not diffs else diffs, flush=True)
