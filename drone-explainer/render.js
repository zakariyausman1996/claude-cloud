// Renders index.html frame by frame with headless Chromium, then encodes with ffmpeg.
// Usage: node render.js            full render  -> out/drone-explainer.mp4
//        node render.js stills     contact-sheet stills only -> out/stills/
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const FPS = 30, DUR = 20, W = 1080, H = 1920, WORKERS = 4;
const root = __dirname, url = 'file://' + path.join(root, 'index.html');
const mode = process.argv[2] || 'video';

(async () => {
  const browser = await chromium.launch();
  const open = async () => {
    const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    page.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exit(1); });
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    return page;
  };

  if (mode === 'stills') {
    const dir = path.join(root, 'out/stills'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const times = process.argv.slice(3).map(Number);
    const page = await open();
    for (const t of times) {
      await page.evaluate(t => window.renderAt(t), t);
      await page.screenshot({ path: path.join(dir, `t${t.toFixed(2).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 85 });
    }
    await browser.close();
    return;
  }

  const dir = path.join(root, 'out/frames'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const total = FPS * DUR; let next = 0;
  await Promise.all(Array.from({ length: WORKERS }, async () => {
    const page = await open();
    for (;;) {
      const i = next++; if (i >= total) break;
      await page.evaluate(t => window.renderAt(t), i / FPS);
      await page.screenshot({ path: path.join(dir, `f${String(i).padStart(4, '0')}.png`) });
    }
  }));
  await browser.close();
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(dir, 'f%04d.png'), '-i', path.join(root, 'audio/vo.wav'),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-af', 'apad', '-t', String(DUR), '-movflags', '+faststart',
    path.join(root, 'out/drone-explainer.mp4')], { stdio: 'inherit' });
  fs.rmSync(dir, { recursive: true, force: true });
  console.log('wrote out/drone-explainer.mp4');
})();
