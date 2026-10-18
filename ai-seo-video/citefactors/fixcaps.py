"""Caption text fixes after voice generation (spoken spelling -> written spelling)."""
import json
s = open("timeline.js").read(); tl = json.loads(s[s.index("{"):s.rindex("}") + 1])
for sc in tl["scenes"]:
    ws, out, i = sc["words"], [], 0
    while i < len(ws):
        w = ws[i]
        if w["w"].lower() == "data" and i + 1 < len(ws) and ws[i + 1]["w"].lower() == "no-snippet":
            n = ws[i + 1]; out.append({"t": w["t"], "d": round(n["t"] + n["d"] - w["t"], 3), "w": "data-nosnippet"}); i += 2; continue
        if w["w"].lower() == "no-snippet": w = {**w, "w": "nosnippet"}
        out.append(w); i += 1
    sc["words"] = out
open("timeline.js", "w").write("window.TL=" + json.dumps(tl) + ";\n")
