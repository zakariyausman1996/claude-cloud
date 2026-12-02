// node render_full.js                     -> out/upwork-intro-full.mp4
// node render_full.js stills 2 5.5        -> out/stills/*.jpg at those output times
// node render_full.js short               -> out/upwork-intro-60s.mp4 (cut list from make_short.py)
// node render_full.js short-stills 2 5.5  -> out/stills/*.jpg on the 60 s timeline
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const FPS = 30, root = __dirname, url = 'file://' + path.join(root, 'full.html');
const arg = process.argv[2] || 'video', SHORT = arg.startsWith('short');
const mode = arg.replace(/^short-?/, '') || 'video';
const CUT = SHORT ? JSON.parse(fs.readFileSync(path.join(root, 'cut60.json'), 'utf8')) : null;
const AUDIO = path.join(root, SHORT ? 'media/full/voice60.wav' : 'media/full/voice.wav');
const OUT = path.join(root, SHORT ? 'out/upwork-intro-60s.mp4' : 'out/upwork-intro-full.mp4');
const audioDur = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', AUDIO]).toString());
const FRAMES = Math.floor(audioDur * FPS);

(async () => {
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const open = async () => {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
    page.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exit(1); });
    if (CUT) await page.addInitScript(c => { window.CUT = c; }, CUT);
    await page.goto(url); await page.evaluate(() => document.fonts.ready);
    return page;
  };
  if (mode === 'stills') {
    const dir = path.join(root, 'out/stills'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const page = await open();
    for (const t of process.argv.slice(3).map(Number)) {
      await page.evaluate(t => window.renderAt(t), t);
      await page.screenshot({ path: path.join(dir, `t${t.toFixed(2).padStart(6, '0')}.jpg`), type: 'jpeg', quality: 85 });
    }
    return browser.close();
  }
  const dir = path.join(root, 'out/frames_full'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  let next = 0, done = 0;
  const t0 = Date.now();
  await Promise.all(Array.from({ length: 4 }, async () => {
    const page = await open();
    for (;;) {
      const i = next++; if (i >= FRAMES) break;
      await page.evaluate(t => window.renderAt(t), i / FPS);
      await page.screenshot({ path: path.join(dir, `f${String(i).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 93 });
      if (++done % 300 === 0) console.log(`${done}/${FRAMES} frames, ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
  }));
  await browser.close();
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(dir, 'f%05d.jpg'), '-i', AUDIO,
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart',
    OUT], { stdio: 'inherit' });
  fs.rmSync(dir, { recursive: true, force: true });
  console.log('wrote', path.relative(root, OUT));
})();
