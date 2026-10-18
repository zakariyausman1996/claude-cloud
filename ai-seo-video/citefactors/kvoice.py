"""Voiceover with Kokoro (local) + word timings -> build/voice.m4a + timeline.js"""
import os, json, subprocess, numpy as np, soundfile as sf
from kokoro import KPipeline
FF = os.environ.get("FFMPEG", "ffmpeg")
src = open("voice.py").read()
SCENES = eval(src[src.index("SCENES = ") + 9:src.index("\n# spoken")])
VOICE, SPEED, GAP, SR = "am_michael", float(os.environ.get("SPEED", 1.42)), 0.2, 24000
p = KPipeline(lang_code="a")
LEAD, PAUSE = 0.08, 0.3  # keep this much silence before each line / at most this much inside it

def squeeze(a, words, t0):
    """Trim the silence the '...' prefix leaves and cap long pauses; shift word timings to match."""
    w = int(.01 * SR); loud = np.array([np.abs(a[j:j + w]).max() > 0.01 for j in range(0, len(a), w)])
    on = np.where(loud)[0]; cuts = [(0, max(0, on[0] * w - int(LEAD * SR)))]
    run = 0
    for f in range(on[0], len(loud)):
        if not loud[f]: run += 1; continue
        if run * w > PAUSE * SR:
            keep = int(PAUSE * SR); s = (f - run) * w + keep // 2; cuts.append((s, run * w - keep))
        run = 0
    def shift(sec):
        n = int((sec - t0) * SR); return sec - sum(min(c, max(0, n - s)) for s, c in cuts) / SR
    keep = np.ones(len(a), bool)
    for s, c in cuts: keep[s:s + c] = False
    return a[keep], [{**x, "t": round(shift(x["t"]), 3)} for x in words]
os.makedirs("build", exist_ok=True)
t, tl, mix = 0.2, [], []
for i, s in enumerate(SCENES):
    s, sp = s if isinstance(s, tuple) else (s, SPEED)
    aud, words, off = [], [], 0.0
    for r in p(s, voice=VOICE, speed=sp):
        a = r.audio.numpy() if hasattr(r.audio, "numpy") else np.asarray(r.audio)
        for tk in (r.tokens or []):
            if words and tk.text.strip() in (".", "?", "!") and tk.text != "...": words[-1]["e"] = 1  # sentence end -> caption break
            if tk.start_ts is None or not tk.text.strip() or not any(ch.isalnum() for ch in tk.text): continue
            words.append({"t": round(t + off + tk.start_ts, 3), "d": round(max(.05, (tk.end_ts or tk.start_ts + .2) - tk.start_ts), 3), "w": tk.text})
        aud.append(a); off += len(a) / SR
    a = np.concatenate(aud)
    # trim trailing silence, keeping the quiet tail of a final "s" and fading it out
    nz = np.where(np.abs(a) > 0.003)[0]; a = a[: nz[-1] + int(.12 * SR)].copy(); n = int(.04 * SR); a[-n:] *= np.linspace(1, 0, n)
    a, words = squeeze(a, words, t)
    sf.write(f"build/s{i}.wav", a, SR)
    d = len(a) / SR
    tl.append({"start": round(t, 3), "dur": round(d + GAP, 3), "words": words}); t += d + GAP
    print(i, round(d, 2), len(words), flush=True)
total = t + 1.2
open("timeline.js", "w").write("window.TL=" + json.dumps({"total": round(total, 3), "scenes": tl}) + ";\n")
inputs, fl = [], []
for i, sc in enumerate(tl):
    inputs += ["-i", f"build/s{i}.wav"]; ms = int(sc["start"] * 1000); fl.append(f"[{i}]adelay={ms}|{ms}[a{i}]")
fl.append("".join(f"[a{i}]" for i in range(len(tl))) + f"amix=inputs={len(tl)}:normalize=0,apad,atrim=0:{total},loudnorm=I=-16[o]")
subprocess.run([FF, "-v", "error", "-y", *inputs, "-filter_complex", ";".join(fl), "-map", "[o]", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "build/voice.m4a"], check=True)
print("total", round(total, 2))
