// Renders tools/hero-scene.html to assets/hero.mp4, hero.webm and hero-poster.jpg.
// Placeholder film until real job footage is supplied. Run: node tools/render-hero.mjs
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', 'assets');
const FPS = 30;
const dir = mkdtempSync(join(tmpdir(), 'hero-'));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
await page.goto(pathToFileURL(join(here, 'hero-scene.html')).href + '?static');
const dur = await page.evaluate(() => window.DUR);
for (let i = 0; i < dur * FPS; i++) {
  const data = await page.evaluate((t) => { renderFrame(t); return document.getElementById('c').toDataURL('image/jpeg', 0.92).split(',')[1]; }, i / FPS);
  writeFileSync(join(dir, `f${String(i).padStart(4, '0')}.jpg`), Buffer.from(data, 'base64'));
}
const poster = await page.evaluate(() => { renderFrame(10); return document.getElementById('c').toDataURL('image/jpeg', 0.8).split(',')[1]; });
writeFileSync(join(out, 'hero-poster.jpg'), Buffer.from(poster, 'base64'));
await browser.close();
const input = ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(dir, 'f%04d.jpg')];
execFileSync('ffmpeg', [...input, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '26', '-preset', 'slow', '-movflags', '+faststart', '-an', join(out, 'hero.mp4')]);
execFileSync('ffmpeg', [...input, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '38', '-an', join(out, 'hero.webm')]);
rmSync(dir, { recursive: true });
console.log('done');
