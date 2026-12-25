import { execFileSync } from 'node:child_process'; import http from 'node:http'; import { mkdirSync, mkdtempSync, readFileSync, statSync, writeFileSync } from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { _electron as electron } from 'playwright-core';
const root = process.cwd(); const out = path.join(root, 'tests', 'e2e', 'out'); mkdirSync(out, { recursive: true });
const work = mkdtempSync(path.join(os.tmpdir(), 'fita-local-')); const file = path.join(work, 'clip.mp4');
execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'testsrc2=size=1280x720:rate=30:duration=20', '-f', 'lavfi', '-i', 'sine=duration=20', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-movflags', '+faststart', file]);
const size = statSync(file).size; const data = readFileSync(file);
const srv = http.createServer((q, s) => { const m = /bytes=(\d+)-(\d*)/.exec(q.headers.range ?? ''); const a = m ? +m[1] : 0; const b = m && m[2] ? +m[2] : size - 1; s.writeHead(m ? 206 : 200, { 'content-type': 'video/mp4', 'accept-ranges': 'bytes', 'content-length': b - a + 1, ...(m ? { 'content-range': `bytes ${a}-${b}/${size}` } : {}) }); s.end(q.method === 'HEAD' ? undefined : data.subarray(a, b + 1)); }).listen(0, '127.0.0.1'); await new Promise((r) => srv.once('listening', r));
let bad = 0;
for (const [lang, paste] of [['en-US', 'Paste'], ['pt-BR', 'Colar']]) {
  const ud = path.join(work, lang); mkdirSync(ud); writeFileSync(path.join(ud, 'settings.json'), JSON.stringify({ folder: path.join(work, `out-${lang}`), concurrency: 2, cookies: 'none' }));
  const app = await electron.launch({ executablePath: path.join(root, 'release', 'win-unpacked', 'Fita.exe'), args: [`--lang=${lang}`], env: { ...process.env, FITA_USER_DATA: ud } }); const page = await app.firstWindow(); const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.waitForSelector('.topbar'); await app.evaluate(({ clipboard }, t) => clipboard.writeText(t), `http://127.0.0.1:${srv.address().port}/clip.mp4`);
  await page.getByRole('button', { name: paste }).click(); await page.waitForSelector('.options, .error-note', { timeout: 90000 }); await page.waitForTimeout(700); await page.screenshot({ path: path.join(out, `local-${lang}.png`) });
  console.log(lang, 'lang:', await page.evaluate(() => document.documentElement.lang), '|', (await page.innerText('.view')).replace(/\n+/g, ' / ').slice(0, 500));
  await page.locator('.download-button').click(); let item; for (let i = 0; i < 200 && !item; i += 1) { const [f] = await page.evaluate(() => window.fita.getQueue()); if (f && ['done', 'error'].includes(f.status)) item = f; await new Promise((r) => setTimeout(r, 300)); }
  await page.screenshot({ path: path.join(out, `local-done-${lang}.png`) }); console.log(' status:', item?.status, item?.stage, item?.error?.title ?? '', item?.filePath ? execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_name', '-of', 'csv=p=0', item.filePath], { encoding: 'utf8' }).trim().replace(/\s+/g, '+') : '', 'errors:', JSON.stringify(errors)); if (item?.status !== 'done' || errors.length) bad = 1; await app.close();
}
srv.close(); process.exit(bad);
