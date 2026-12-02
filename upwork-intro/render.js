// node render.js            -> out/upwork-intro-sample.mp4
// node render.js stills 2 5 -> out/stills/*.jpg at those times
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const FPS = 30, FRAMES = 529, root = __dirname, url = 'file://' + path.join(root, 'index.html');
const mode = process.argv[2] || 'video';

(async () => {
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const open = async () => {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    page.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exit(1); });
    await page.goto(url); await page.evaluate(() => document.fonts.ready);
    return page;
  };
  if (mode === 'stills') {
    const dir = path.join(root, 'out/stills'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const page = await open();
    for (const t of process.argv.slice(3).map(Number)) {
      await page.evaluate(t => window.renderAt(t), t);
      await page.screenshot({ path: path.join(dir, `t${t.toFixed(2).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 85 });
    }
    return browser.close();
  }
  const dir = path.join(root, 'out/frames'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  let next = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    const page = await open();
    for (;;) { const i = next++; if (i >= FRAMES) break;
      await page.evaluate(t => window.renderAt(t), i / FPS);
      await page.screenshot({ path: path.join(dir, `f${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 95 }); }
  }));
  await browser.close();
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(dir, 'f%04d.jpg'), '-i', path.join(root, 'media/voice.wav'),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart',
    path.join(root, 'out/upwork-intro-sample.mp4')], { stdio: 'inherit' });
  fs.rmSync(dir, { recursive: true, force: true });
  console.log('wrote out/upwork-intro-sample.mp4');
})();
