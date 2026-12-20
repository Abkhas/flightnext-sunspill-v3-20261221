import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('/home/hatch/workspace/makefun-spot-the-difference-20261121/dev/node_modules/playwright-core');
import http from 'node:http';
import { createReadStream, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = fileURLToPath(new URL('.', import.meta.url));
const gameDir = join(here, 'game');
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  const p = join(gameDir, u === '/' ? 'index.html' : u);
  if (!existsSync(p)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }[extname(p)] || 'text/plain' });
  createReadStream(p).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const browser = await chromium.launch({
  executablePath: '/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome',
  headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const names = ['cover', 'cockpit', 'turnaround', 'atlas'];
for (let i = 1; i <= 4; i++) {
  const page = await browser.newPage({ viewport: { width: 1024, height: 640 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.goto(`http://127.0.0.1:${port}/?shot=${i}`);
  await page.waitForTimeout(650);
  await page.screenshot({ path: join(here, 'screenshots', `0${i}-${names[i - 1]}.jpg`), type: 'jpeg', quality: 86 });
  console.log(i, names[i - 1], errs);
  await page.close();
}
// playable smoke: keys move the plane, no errors over 3s of flight
const page = await browser.newPage({ viewport: { width: 1024, height: 640 } });
const errs = [];
page.on('pageerror', e => errs.push(String(e)));
await page.goto(`http://127.0.0.1:${port}/`);
await page.keyboard.down('w'); await page.keyboard.down('d');
await page.waitForTimeout(1600);
await page.keyboard.press('1'); await page.keyboard.press('c');
await page.waitForTimeout(700);
await page.keyboard.press('m'); await page.waitForTimeout(400);
await page.keyboard.press('t'); await page.waitForTimeout(400);
await page.keyboard.press('2'); await page.waitForTimeout(600);
console.log('smoke errors', errs);
await browser.close(); server.close();
