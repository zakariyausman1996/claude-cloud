// node render_thumb.js [person.png] -> out/thumbnail.jpg (1280x720, YouTube size)
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const root = __dirname;

(async () => {
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
  page.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exit(1); });
  await page.goto('file://' + path.join(root, 'thumbnail.html'));
  if (process.argv[2]) await page.evaluate(src => { document.getElementById('me').src = src; }, 'file://' + path.resolve(process.argv[2]));
  await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map(i => i.decode())]));
  fs.mkdirSync(path.join(root, 'out'), { recursive: true });
  const big = path.join(root, 'out/thumbnail@2x.png');
  await page.screenshot({ path: big });
  await browser.close();
  // supersample: render at 2x, downscale to 1280x720 for a crisp result
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', big, '-vf', 'scale=1280:720:flags=lanczos', '-q:v', '2', path.join(root, 'out/thumbnail.jpg')]);
  console.log('wrote out/thumbnail.jpg', (fs.statSync(path.join(root, 'out/thumbnail.jpg')).size / 1024).toFixed(0) + ' KB');
})();
