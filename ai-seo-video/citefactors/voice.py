"""Generate the voiceover per section with word timings -> build/voice.m4a + timeline.js"""
import asyncio, json, os, subprocess, certifi
if os.path.exists("/root/.ccr/ca-bundle.crt"):
    certifi.where = lambda: "/root/.ccr/ca-bundle.crt"
import edge_tts

VOICE, RATE, GAP = "en-US-BrianNeural", "+35%", 0.25
FF = os.environ.get("FFMPEG", "ffmpeg")
SCENES = ["... Do you know what makes AI cite your page? Let's break it down.", '... A URL typically needs to be accessible and crawlable, either during training or grounding, for an AI engine to cite it. AI crawlers like OAI-SearchBot and GPTBot must not be blocked in Cloudflare.', "... Ranking well in traditional search is strongly linked to AI [citations](/sItˈAʃəns/). [Ahrefs](/ˈAʧɹɛfs/) found 38% of AI Overview citations come from Google's top 10 results.", '... AI engines also run [related](/ɹɪlˈAtɪd/) [fan-out](/fˈæn ˈWt/) searches to support their answers. Ranking for these [related](/ɹɪlˈAtɪd/) queries helps you get cited.', '... Preview controls like the [nosnippet](/nˌOsnˈɪpət/) robots [meta](/mˈɛtə/) tag and [data-nosnippet](/dˈAtə nˌOsnˈɪpət/) limit how much of your page Google and Bing can show. Restricting your text can lower your AI visibility.', "... Pages that get cited closely match both the question and the AI's answer, in their titles, subheadings and content.", '... AI tends to cite pages whose format [fits](/fˈɪtts/) the question. Listicles for best queries, and step-by-step guides for how-to queries.', '... The more [related](/ɹɪlˈAtɪd/) queries your site ranks for, the higher the chance of being [cited](/sˈItɪd/) at least once.', "... AI doesn't treat all page content equally. Gemini reads only part of each page, so put important content near the top.", '... AI splits pages [into](/ˈɪntˌu/) [sections](/sˈɛkʃənss/) before reading them. Clear headings, sections and tables make your content easier to extract.', '... Use specific, verifiable facts. Not, adults need a lot of protein. But, experts recommend 0.8 grams of protein per kilogram of body weight.', '... AI prefers definitive statements over [hedged](/hˈɛʤdt/) ones. For example, magnesium glycinate [is](/ˈɪz/) the best choice for sleep.', '... Facts backed by clear sources get cited more often, because AI wants answers it can justify.', '... Key statements should make sense on their own. Not, this ingredient has better evidence. But, magnesium glycinate is supported by 137 scientific studies for heart health.', '... Keep important information in visible HTML text. Content hidden behind JavaScript or tabs is less likely to be cited.', "... Fresh content is linked to more citations, but it depends on the query. A recent sports match needs fresh data. British history doesn't.", '... AI engines favour sources they know and trust. For a health question, Mayo Clinic beats an anonymous health blog.', '... Longer content tended to perform better, but the results were inconsistent.', '... AI favours the language, and sometimes the location, of the question. A question asked in French, in France, is more likely to get French [citations](/sItˈAʃəns/).', '... Use consistent names for your brands, products and people. Say Zyppy every time, not my software.', '... Schema is debated, but nearly every study found a small, consistent positive link with AI [citations](/sItˈAʃəns/).', "... AI may cite a URL it already knows from its training data, without searching. That's why some citations point to pages that no longer exist.", '... Many studies found a relationship between Domain Authority and AI citations, but it was often weak.', "... There's no [credible](/kɹˈɛdɪbəl/) evidence that [LLMs.txt](/ˈɛl ˈɛl ˈɛmz dˈɑt tˈɛkst/) files influence [AI](/ˈAˈI/) [citations](/sˌItˈAʃənz/).", '... Most AI citation factors are traditional SEO. Focus on relevance, trust, [topical](/tˈɑpˌɪkəl/) authority and extractability.', '... Follow for more.']
# spoken token sequences -> caption text
MERGES = [(["robots", "dot", "text"], "robots.txt"), (["O", "A", "I", "SearchBot"], "OAI-SearchBot"), (["llms", "text"], "llms.txt")]

def merge(words):
    out, i = [], 0
    while i < len(words):
        for seq, cap in MERGES:
            n = len(seq)
            if [w["w"] for w in words[i:i + n]] == seq:
                last = words[i + n - 1]
                out.append({"t": words[i]["t"], "d": last["t"] + last["d"] - words[i]["t"], "w": cap}); i += n; break
        else:
            out.append(words[i]); i += 1
    return out

async def one(i, text, tries=5):
    for k in range(tries):
        try:
            return await _one(i, text)
        except edge_tts.exceptions.NoAudioReceived:
            if k == tries - 1: raise
            await asyncio.sleep(2 * (k + 1))

async def _one(i, text):
    words, path = [], f"build/s{i}.mp3"
    with open(path, "wb") as f:
        async for ch in edge_tts.Communicate(text, VOICE, rate=RATE, boundary="WordBoundary").stream():
            if ch["type"] == "audio": f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                words.append({"t": ch["offset"] / 1e7, "d": ch["duration"] / 1e7, "w": ch["text"]})
    dur = float(subprocess.run([FF, "-i", path], capture_output=True, text=True).stderr.split("Duration: ")[1].split(",")[0].split(":")[-1])
    return {"words": merge(words), "audio": dur}

async def main():
    os.makedirs("build", exist_ok=True)
    res = [await one(i, s) for i, s in enumerate(SCENES)]
    t, tl = 0.2, []
    for r in res:
        dur = r["audio"] + GAP
        tl.append({"start": round(t, 3), "dur": round(dur, 3), "words": [{**w, "t": round(w["t"] + t, 3)} for w in r["words"]]})
        t += dur
    total = t + 1.2
    open("timeline.js", "w").write("window.TL=" + json.dumps({"total": round(total, 3), "scenes": tl}) + ";\n")
    inputs, fl = [], []
    for i, s in enumerate(tl):
        inputs += ["-i", f"build/s{i}.mp3"]; ms = int(s["start"] * 1000); fl.append(f"[{i}]adelay={ms}|{ms}[a{i}]")
    fl.append("".join(f"[a{i}]" for i in range(len(tl))) + f"amix=inputs={len(tl)}:normalize=0,apad,atrim=0:{total},loudnorm=I=-16[o]")
    subprocess.run([FF, "-v", "error", "-y", *inputs, "-filter_complex", ";".join(fl), "-map", "[o]", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "build/voice.m4a"], check=True)
    print("total", round(total, 2), [round(s["dur"], 1) for s in tl])

asyncio.run(main())
