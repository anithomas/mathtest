// Render a lesson film with only Playwright (Chromium) and ffmpeg: no other library needed.
//   node films/chalk/render.mjs <film> [--poster <seconds>] [--still <s1,s2,…>] [--workers <n>]
// → out/<film>.mp4 (1280×720, 30 fps, silent) and out/<film>.jpg, or out/<film>-<s>.jpg stills.
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { spawn, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), OUT = join(HERE, 'out'), FPS = 30;
const [film, ...rest] = process.argv.slice(2);
const opt = n => { const i = rest.indexOf('--' + n); return i < 0 ? null : rest[i + 1]; };
if (!/^[a-z0-9-]+$/.test(film || '')) { console.error('usage: node films/chalk/render.mjs <film> [--poster s] [--still s1,s2] [--workers n]'); process.exit(1); }

// The film page's few easing helpers, served at the address the page imports.
const LIB = `export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const TAU = Math.PI * 2;
export const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
export const lerp = (a, b, u) => a + (b - a) * u;
export const ss = u => { u = clamp(u); return u * u * (3 - 2 * u); };
export const eio = u => { u = clamp(u); return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };`;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml' };

const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (path === '/core/lib.js') { res.writeHead(200, { 'content-type': TYPES['.js'] }); return res.end(LIB); }
  const file = normalize(join(HERE, path === '/' ? 'index.html' : path));
  if (!file.startsWith(HERE + sep)) { res.writeHead(403); return res.end(); }
  try { const body = await readFile(file); res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' }); res.end(body); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));

let playwright;
const require = createRequire(import.meta.url);
try { playwright = require('playwright'); }
catch { playwright = require(join(execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim(), 'playwright')); }
const browser = await playwright.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

async function openPage() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', e => { console.error('page error:', e.message); process.exitCode = 1; });
  await page.goto(`http://127.0.0.1:${server.address().port}/?film=${film}&nosubs`);
  await page.waitForFunction(() => window.READY, null, { timeout: 25000 });
  return page;
}
const frame = async (page, t) => Buffer.from(await page.evaluate(s => {
  window.render(s);
  return document.getElementById('c').toDataURL('image/jpeg', .95).split(',')[1];
}, t), 'base64');
const ffmpeg = args => {
  const p = spawn('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: ['pipe', 'inherit', 'inherit'] });
  p.done = new Promise((ok, no) => p.on('close', c => c ? no(new Error('ffmpeg exited with ' + c)) : ok()));
  return p;
};
const still = async (page, t, name) => {
  const p = ffmpeg(['-f', 'mjpeg', '-i', '-', '-frames:v', '1', '-q:v', '5', join(OUT, name + '.jpg')]);
  p.stdin.end(await frame(page, t)); await p.done;
};

await mkdir(OUT, { recursive: true });
try {
  const first = await openPage(), DUR = await first.evaluate(() => window.DUR);
  if (opt('still')) {
    for (const s of opt('still').split(',')) await still(first, +s, `${film}-${s}`);
  } else {
    const N = Math.round(DUR * FPS), n = +(opt('workers') || 3);
    const pages = [first, ...await Promise.all(Array.from({ length: n - 1 }, openPage))];
    // light denoise removes the slate's moving grain, which keeps the file small enough for a phone
    const enc = ffmpeg(['-f', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-vf', 'hqdn3d=3:3:6:6', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '35', '-tune', 'stillimage', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', join(OUT, film + '.mp4')]);
    for (let i = 0; i < N; i += n) {
      const batch = await Promise.all(pages.map((p, k) => i + k < N ? frame(p, (i + k) / FPS) : null));
      for (const b of batch) if (b && !enc.stdin.write(b)) await new Promise(r => enc.stdin.once('drain', r));
    }
    enc.stdin.end(); await enc.done;
    await still(first, opt('poster') ? +opt('poster') : DUR - .5, film);
    console.log(`${film}: ${DUR} s, ${N} frames`);
  }
} finally { await browser.close(); server.close(); }
