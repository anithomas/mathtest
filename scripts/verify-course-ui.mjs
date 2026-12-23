// Opens a course in a real browser and uses it the way a student does: every tab, lesson, tool, interactive model,
// guided problem, quiz level and exam simulation, on a laptop and a phone. Fails on any script error, empty panel,
// wrong marking, sideways scrolling or lost progress. Content checks cannot see these: SCH4U's calculators once
// shipped broken while every other check passed.
//
//   node scripts/verify-course-ui.mjs SBI4U [--shots /tmp/shots]
//
// Needs Playwright with Chromium (preinstalled in Claude's cloud container; elsewhere: npx playwright install chromium).
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [id] = process.argv.slice(2), si = process.argv.indexOf('--shots'), shots = si > 0 ? process.argv[si + 1] : null;
if (!id || !fs.existsSync(path.join(ROOT, id, 'index.html'))) { console.error('usage: node scripts/verify-course-ui.mjs <COURSE> [--shots <folder>]'); process.exit(2); }
if (shots) fs.mkdirSync(shots, { recursive: true });

/* The three parts share nothing, so they run side by side in their own process. */
const pi = process.argv.indexOf('--part'), part = pi > 0 ? process.argv[pi + 1] : null;
if (!part) {
  const results = await Promise.all(['study', 'practice', 'phone'].map(p => new Promise(resolve => {
    const child = spawn(process.execPath, [fileURLToPath(import.meta.url), id, '--part', p, ...(shots ? ['--shots', shots] : [])]);
    let text = '', err = ''; child.stdout.on('data', d => { text += d; }); child.stderr.on('data', d => { err += d; });
    child.on('close', () => { try { resolve(JSON.parse(text)); } catch { resolve({ done: [], failures: [`${p}: could not run (${err.trim().split('\n').find(l => /Error/.test(l)) || 'no output'})`] }); } });
  })));
  const failures = [...new Set(results.flatMap(r => r.failures))], done = results.flatMap(r => r.done);
  console.log(`${id}: ${done.length} area(s) work${failures.length ? `, ${failures.length} problem(s):` : '.'}`);
  failures.forEach(f => console.log('  FAIL ' + f));
  process.exit(failures.length ? 1 : 0);
}

const TYPES = { '.vtt': 'text/vtt', '.m4a': 'audio/mp4', '.json': 'application/json', '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp4': 'video/mp4', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  let file = path.normalize(path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  if (file.endsWith(path.sep)) file += 'index.html';
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' }).end(body(file));
});
// MPT and LMCA offer the no-sign-in preview only when Firebase is not configured
function body(file) { const b = fs.readFileSync(file); return file.endsWith('index.html') && !b.includes('offerLocalPreview') ? b.toString().replace(/apiKey: "[^"]*"/, 'apiKey: "PASTE_"') : b; }
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

const failures = [], done = [];
let where = 'loading';
const missing = new Set();
const fail = msg => { failures.push(`${where}: ${msg}`); };
const browser = await chromium.launch();

async function open(viewport) {
  const ctx = await browser.newContext({ viewport, reducedMotion: 'reduce' });
  await ctx.route(url => url.hostname !== '127.0.0.1', r => r.abort()); // no sign-in, no analytics
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror', e => fail(`script error: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|Failed to load resource/.test(m.text())) fail(`console error: ${m.text().slice(0, 160)}`); });
  page.on('response', r => { // a missing file is asked for again on every redraw: report it once
    const file = new URL(r.url()).pathname;
    if (r.status() === 404 && !/favicon/.test(file) && !missing.has(file)) { missing.add(file); fail(`missing file ${file}`); }
  });
  // no animation, smooth scrolling or pop-up in the way: they only make each click wait
  await page.addInitScript(() => addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '*{scroll-behavior:auto!important;animation:none!important;transition:none!important}#toast{pointer-events:none!important}'; document.head.append(s); }));
  await page.goto(`${base}/${id}/`);
  await page.locator('button:has-text("Preview locally")').click({ timeout: 20000 });
  if (await page.locator('#pf-save').count()) { await page.fill('#pf-name', 'Test Student'); await page.click('#pf-save'); }
  return page;
}
const tab = (page, v) => page.click(`nav.tabs [data-view="${v}"]`);
const shot = async (page, name, sel) => { // the whole page, or one section: a page with every unit open is too tall to look at
  if (!shots) return; const file = { path: path.join(shots, `${id}-${name}.png`) };
  if (sel) await page.locator(sel).first().screenshot(file); else await page.screenshot({ ...file, fullPage: true });
};
const noSideways = async page => { const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); if (over > 1) fail(`page scrolls sideways by ${over}px`); };
const badText = async (page, sel) => { // a text piece that is only "undefined" is a bug; "the slope is undefined" is maths
  const t = await page.locator(sel).first().innerText(), m = t.match(/\bNaN\b|\[object|[^\n]{0,40}[\^_]\{[^\n]{0,20}/);
  if (m) fail(`shows "${m[0].trim()}"`);
  if (await page.locator(sel).first().evaluate(e => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); while (w.nextNode()) if (/^\s*undefined\s*$/.test(w.currentNode.nodeValue) && !w.currentNode.parentElement.closest('.opt,b,strong,td')) return true; return false; })) fail('shows "undefined"');
  return t;
};
const step = async (name, fn) => { where = name; const n = failures.length, t0 = Date.now(); try { await fn(); } catch (e) { fail(e.message.split('\n')[0]); } if (failures.length === n) done.push(name); if (process.env.TIMES) console.error(`${Date.now() - t0} ms ${name}`); };

/* ---------- laptop, or phone for that part ---------- */
const page = await open(part === 'phone' ? { width: 375, height: 740 } : { width: 1280, height: 900 });
const data = await page.evaluate(id => { const d = window[id]; return d && d.Q ? { q: d.Q.map(({ id, t, a, ans, o }) => ({ id, t, a, ans, o })), lessons: d.LESSONS.length, units: d.UNITS.map(u => u.id), guided: (d.GUIDED || []).map(g => ({ id: g.id, ans: g.steps.map(s => s.ans) })) } : null; }, id);
const views = await page.locator('nav.tabs button:not(.hidden)').evaluateAll(b => b.map(x => x.dataset.view));
if (part === 'study') for (const v of views) await step(`tab ${v}`, async () => { await tab(page, v); if ((await badText(page, '#views')).length < 80) fail('almost empty'); await noSideways(page); await shot(page, v); });

const openSec = async sec => { await tab(page, 'study'); const s = page.locator(`[data-sec="${sec}"]`); if (!(await s.count())) return null; if (!(await s.evaluate(e => e.classList.contains('open')))) await s.locator('> button').click(); return s; };
const exercise = async (scope, label) => { // move every control to both ends and every option
  const box = page.locator(scope), before = await box.innerHTML();
  let changed = false, controls = 0;
  for (const c of await box.locator('input[type=range]').all()) { controls++; for (const end of ['max', 'min']) { await c.evaluate((e, end) => { e.value = e[end]; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, end); changed ||= (await box.innerHTML()) !== before; await badText(page, scope); } }
  for (const c of await box.locator('input[type=checkbox]').all()) { controls++; await c.click(); changed ||= (await box.innerHTML()) !== before; await badText(page, scope); }
  for (const c of await box.locator('select').all()) { controls++; for (const v of await c.locator('option').evaluateAll(o => o.map(x => x.value))) { await c.selectOption(v); changed ||= (await box.innerHTML()) !== before; await badText(page, scope); } }
  const buttons = await box.locator('button').count(); for (let i = 0; i < buttons; i++) { controls++; const b = box.locator('button').nth(i); if (await b.count() && await b.isEnabled()) { await b.click(); changed ||= (await box.innerHTML()) !== before; await badText(page, scope); } }
  if (await box.locator('.mdl-play').count()) { // Play must move the picture by itself, and Pause must stop it
    const play = box.locator('.mdl-play'), picture = () => box.evaluate(e => { const c = e.cloneNode(true); c.querySelectorAll('.mdl-play').forEach(b => b.remove()); return c.innerHTML; });
    await page.emulateMedia({ reducedMotion: 'no-preference' }); await box.locator('input[type=range]').evaluateAll(els => els.forEach(e => { e.value = e.min; e.dispatchEvent(new Event('input', { bubbles: true })); }));
    if (/Pause/.test(await play.innerText())) await play.click();
    await play.click(); const from = await picture(); let moved = false;
    for (let i = 0; i < 25 && !moved; i++) { await page.waitForTimeout(80); moved = (await picture()) !== from; }
    if (!moved) fail(`${label}: Play does not move anything`);
    if (/Pause/.test(await play.innerText())) await play.click();
    const still = await picture(); await page.waitForTimeout(150); if ((await picture()) !== still) fail(`${label}: Pause does not stop it`);
    await badText(page, scope); await page.emulateMedia({ reducedMotion: 'reduce' });
  }
  if (!controls && !(await box.locator('input').count())) fail(`${label} has nothing to interact with`); else if (controls && !changed) fail(`${label} does not respond to its controls`);
  const unnamed = await box.locator('input,select').evaluateAll(els => els.filter(e => !e.labels?.length && !e.getAttribute('aria-label')).length); if (unnamed) fail(`${label}: ${unnamed} control(s) have no name for a screen reader (inside a label that holds an <output> first, the label names the output: add aria-label)`);
  for (const s of await box.locator('svg').all()) if (!(await s.evaluate(e => e.getAttribute('aria-hidden') === 'true' || !!e.querySelector('title') || !!e.getAttribute('aria-label') || !!e.closest('[role=img]')))) fail(`${label}: a drawing has no text title`);
};

if (!data) { if (part === 'study') done.push('question-bank course: only the tabs were checked'); }
else if (part === 'study') {
  for (const u of data.units) await step(`unit ${u}`, async () => {
    if (!(await openSec(u))) return fail('no Study Hub section');
    for (const l of await page.locator(`[data-sec="${u}"] .acc.sub`).all()) if (!(await l.evaluate(e => e.classList.contains('open')))) await l.locator('> button').click();
    await page.waitForTimeout(150);
    await badText(page, `[data-sec="${u}"]`); await noSideways(page);
    if (!(await page.locator(`[data-sec="${u}"] .cm-node`).count())) fail('concept map did not draw');
    else { await page.locator(`[data-sec="${u}"] .cm-node`).first().focus(); await page.keyboard.press('Enter'); }
    for (const b of await page.locator(`[data-sec="${u}"] [data-wa]`).evaluateAll(b => b.map(x => x.dataset.wa))) await page.click(`[data-wa="${b}"]`);
    for (const m of await page.locator(`[data-sec="${u}"] [data-model]`).evaluateAll(e => e.map(x => x.dataset.model))) await exercise(`[data-sec="${u}"] [data-model="${m}"]`, `in-lesson model "${m}"`);
    if (!(await page.locator(`[data-sec="${u}"]`).locator('video, .mdl-play, [data-moves]').count())) fail('nothing in this unit moves: add a film or a model with a Play button');
    await shot(page, `unit-${u}`, `[data-sec="${u}"]`);
  });
  await step('lesson quick check', async () => { await openSec(data.units[0]); await page.locator('[data-lc]').first().click(); if (!(await page.locator('.qcheck .explain').count())) fail('no feedback after answering'); });
  await step('mark lesson done', async () => { await page.locator('[data-ldone]').first().click(); });
  await step('interactive models', async () => { if (!(await openSec('models'))) return; for (const k of await page.locator('[data-msel]').evaluateAll(b => b.map(x => x.dataset.msel))) { where = `model ${k}`; await page.click(`[data-msel="${k}"]`); await page.waitForTimeout(120); await exercise(`[data-sec="models"] [data-model="${k}"]`, k); await shot(page, `model-${k}`, '[data-sec="models"]'); } });
  await step('tools', async () => { if (!(await openSec('tools'))) return; for (const k of await page.locator('[data-tool]').evaluateAll(b => b.map(x => x.dataset.tool))) { where = `tool ${k}`; await page.click(`[data-tool="${k}"]`); if ((await badText(page, '#toolbox')).length < 60) fail('almost empty'); for (const r of await page.locator('#toolbox input[type=range]').all()) await r.evaluate(e => { e.value = e.max; e.dispatchEvent(new Event('input', { bubbles: true })); }); await badText(page, '#toolbox'); await shot(page, `tool-${k}`, '[data-sec="tools"]'); } });
  await step('guided problems', async () => { if (!(await openSec('guided'))) return; for (const g of data.guided) { where = `guided ${g.id}`; await page.click(`[data-gsel="${g.id}"]`); for (const a of g.ans) { await page.fill('#gd-in', String(a)); await page.click('#gd-check'); } if (!(await page.locator('[data-sec="guided"] .explain.good').count())) fail('correct answers did not solve it'); } });
  await step('Mistake Clinic', async () => { if (!(await openSec('clinic'))) return fail('missing'); await badText(page, '[data-sec="clinic"]'); });
}
if (data && part === 'practice') {
  const answer = async right => { // answer the question on screen, correctly or not, using the page's own data
    const text = await page.evaluate(id => { const d = window[id], el = document.querySelector('.qtext'), box = document.createElement('div'); const M = s => String(s).replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>').replace(/_\{([^}]*)\}/g, '<sub>$1</sub>').replace(/\{([^{}|]*)\|([^{}|]*)\}/g, '<span class="fr"><span>$1</span><span>$2</span></span>'); const norm = s => { box.innerHTML = s; return box.innerHTML; }; const type = document.querySelector('#num-in') ? 'num' : document.querySelector('.opts') ? 'mc' : 'write'; const shown = [...document.querySelectorAll('.opts .opt .m')].map(e => e.innerHTML).sort().join('|'); const q = d.Q.find(q => q.t === type && norm(M(q.p)) === el.innerHTML && (type !== 'mc' || q.o.map(o => norm(M(o))).sort().join('|') === shown)); return q ? { id: q.id, t: q.t, ans: q.ans, right: q.t === 'mc' ? norm(M(q.o[q.a])) : null } : null; }, id);
    if (!text) throw new Error('could not match the question on screen');
    if (text.t === 'mc') { const opts = page.locator('.opts .opt'); for (let i = 0; i < await opts.count(); i++) if ((await opts.nth(i).locator('.m').innerHTML() === text.right) === right) { await opts.nth(i).click(); break; } }
    else if (text.t === 'num') { await page.fill('#num-in', right ? String(text.ans) : String(text.ans + 1000 + Math.abs(text.ans))); await page.click('#btn-numcheck'); }
    else { await page.fill('#wr-in', 'My explanation.'); await page.click('#btn-model'); for (const c of await page.locator('[data-chk]').all()) if (right) await c.check(); }
    return text;
  };
  for (const [lvl, name] of [['any', 'Any'], ['1', 'Knowledge'], ['2', 'Application'], ['3', 'Thinking'], ['4', 'Communication'], ['5', 'Challenge']]) await step(`quiz level ${name}`, async () => {
    await tab(page, 'quiz'); await page.click('.secbtn[data-key="mixed"]'); await page.click(`[data-diff="${lvl}"]`); await page.click('[data-len="5"]'); await page.click('#btn-startquiz');
    for (let i = 0; i < 5; i++) {
      const right = i !== 1;
      while (await page.locator('#tool-hint').count()) await page.click('#tool-hint');
      const q = await answer(right);
      if (q.t !== 'write' && !(await page.locator(right ? '.explain.good' : '.explain.bad').count())) fail(`${q.id}: ${right ? 'the right answer was marked wrong' : 'a wrong answer was marked right'}`);
      await badText(page, '#views'); if (i === 0) await shot(page, `quiz-${name.toLowerCase()}`);
      await page.click('#btn-next');
    }
    if (!/80%/.test(await page.locator('.result-hero').innerText())) fail('4 of 5 right should score 80%');
  });
  for (const [btn, name, per] of [['#btn-startmock', 'mini simulation', 3], ['#btn-startfull', 'full simulation', 5], ['#btn-startch', 'Challenge simulation', 5]]) await step(name, async () => {
    await tab(page, 'mock'); await page.click(btn); const n = await page.locator('.qdot').count(); if (n !== per * data.units.length) fail(`${n} questions, expected ${per * data.units.length}`);
    for (let i = 0; i < n; i++) { where = `${name}, question ${i + 1}`; const q = await answer(true); if (await page.locator('#btn-next').isDisabled()) throw new Error(`${q.id}: the page did not accept the right answer`); if (await page.locator('.explain.good').count()) fail('gave feedback before the end'); await page.click('#btn-next'); }
    if (!/100%/.test(await page.locator('.result-hero').innerText())) fail('all right should score 100%');
  });
  await step('Daily Review', async () => { await tab(page, 'cards'); await page.click('#fc-start'); await page.click('#fc-flip'); await page.click('[data-rate="2"]'); await page.click('#fc-stop'); });
  await step('progress is kept after a reload', async () => { await page.waitForTimeout(1200); await page.reload(); await page.click('button:has-text("Preview locally")'); await tab(page, 'progress'); if (!/simulation|quiz/i.test(await page.locator('#views').innerText())) fail('history is gone'); await noSideways(page); await shot(page, 'progress-after'); });
}

/* ---------- phone ---------- */
if (part === 'phone') for (const v of views) await step(`phone: tab ${v}`, async () => { await tab(page, v); await noSideways(page); });
if (data && part === 'phone') {
  for (const u of data.units) await step(`phone: unit ${u}`, async () => { await openSec(u); for (const l of await page.locator(`[data-sec="${u}"] .acc.sub`).all()) if (!(await l.evaluate(e => e.classList.contains('open')))) await l.locator('> button').click(); await noSideways(page); });
  for (const s of ['models', 'tools', 'guided', 'clinic']) await step(`phone: ${s}`, async () => { if (await openSec(s)) for (const k of await page.locator(`[data-sec="${s}"] [data-msel], [data-sec="${s}"] [data-tool]`).evaluateAll(b => b.map(x => x.dataset.msel ? `[data-msel="${x.dataset.msel}"]` : `[data-tool="${x.dataset.tool}"]`))) { await page.click(k); await page.waitForTimeout(80); await noSideways(page); } await shot(page, `phone-${s}`, `[data-sec="${s}"]`); });
}
await browser.close(); server.close();

console.log(JSON.stringify({ done, failures }));
