// Records the tutor's voice for the lessons and worked examples of a course.
//   node narration/build.mjs LMCA MPT      record what is new or changed
//   node narration/build.mjs --check       fail if any recording is missing or no longer matches its lesson (no voice needed)
//   node narration/build.mjs --text LMCA   print what the tutor will say
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { ROOT, COURSES, parts } from './lessons.mjs'; import { speak } from './speak.mjs';

const VOICE = 'am_michael', SPEED = 0.95, RATE = 24000;            // the same tutor as in the films
const GAP = 0.45, LONG = 0.8;                                      // seconds between steps; before the example, the warning and the tip
const args = process.argv.slice(2), flag = f => args.includes(f), picked = args.filter(a => !a.startsWith('--'));
const unknown = picked.filter(c => !COURSES.includes(c));
if (unknown.length) throw new Error(`unknown course: ${unknown.join(', ')}`);
const cache = path.join(os.tmpdir(), 'lm-narration'); fs.mkdirSync(cache, { recursive: true });
const sha = (s, n) => crypto.createHash('sha1').update(s).digest('hex').slice(0, n);
const dirOf = c => path.join(ROOT, c, 'media/voice');
const script = c => parts(c).map(p => {
  const lines = p.lines.map(([at, text, lead = '']) => ({ at, say: lead + speak(text, c) }));
  return { id: p.id, title: p.title, lines, v: sha(JSON.stringify([VOICE, SPEED, lines]), 10) };
});
const readCues = c => { const f = path.join(dirOf(c), 'cues.json'); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; };
const current = (c, cues, p) => cues?.[p.id]?.v === p.v && fs.existsSync(path.join(dirOf(c), `${p.id}.m4a`));

if (flag('--text')) {
  for (const c of picked) for (const p of script(c)) console.log(`\n## ${c} ${p.id} ${p.title}\n${p.lines.map(l => `${l.at.padEnd(6)} ${l.say}`).join('\n')}`);
} else if (flag('--check')) {
  let bad = 0;
  for (const c of picked.length ? picked : COURSES) {
    const cues = readCues(c);
    if (!cues) { if (picked.length) { console.error(`${c}: not recorded`); bad++; } else console.log(`${c}: not recorded yet`); continue; }
    const list = script(c), ids = new Set(list.map(p => p.id));
    const stale = list.filter(p => !current(c, cues, p)).map(p => p.id), extra = Object.keys(cues).filter(id => !ids.has(id));
    for (const p of list) { const got = cues[p.id]?.cues.map(x => x[0]).join(); if (got && !stale.includes(p.id) && got !== p.lines.map(l => l.at).join()) stale.push(p.id); }
    if (stale.length || extra.length) { console.error(`${c}: record again ${stale.join(', ') || 'none'}; remove ${extra.join(', ') || 'none'}`); bad++; } else console.log(`${c}: ${list.length} recordings match their lessons`);
  }
  if (bad) process.exit(1);
} else {
  if (!picked.length) throw new Error('name a course, such as LMCA');
  const python = process.env.HYPERFRAMES_PYTHON || 'python3';
  const wavOf = say => path.join(cache, `${sha(`${VOICE}|${SPEED}|${say}`, 16)}.wav`);
  for (const c of picked) {
    const dir = dirOf(c), cues = readCues(c) || {}, list = script(c), todo = list.filter(p => !current(c, cues, p));
    fs.mkdirSync(dir, { recursive: true });
    const lines = [...new Set(todo.flatMap(p => p.lines.map(l => l.say)))].filter(s => !fs.existsSync(wavOf(s)));
    console.log(`${c}: ${todo.length} of ${list.length} to record, ${lines.length} lines to speak`);
    if (lines.length) execFileSync(python, [path.join(ROOT, 'films/studio/tts.py')], { input: lines.map(say => JSON.stringify({ say, wav: wavOf(say), voice: VOICE, speed: SPEED })).join('\n'), stdio: ['pipe', 'inherit', 'inherit'] });
    for (const p of todo) {
      const chunks = [], marks = []; let t = 0;
      const silence = s => { const n = Math.round(s * RATE); chunks.push(Buffer.alloc(n * 2)); t += n / RATE; };
      silence(0.15);
      p.lines.forEach((l, i) => {
        if (i) silence(['ex', 'watch', 'm', 'tip'].includes(l.at) ? LONG : GAP);
        marks.push([l.at, +t.toFixed(2)]);
        const pcm = execFileSync('ffmpeg', ['-v', 'error', '-i', wavOf(l.say), '-ac', '1', '-ar', String(RATE), '-f', 's16le', '-'], { maxBuffer: 1 << 28 });
        chunks.push(pcm); t += pcm.length / 2 / RATE;
      });
      silence(0.3);
      const out = path.join(dir, `${p.id}.m4a`), part = `${out}.part.m4a`;
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 's16le', '-ar', String(RATE), '-ac', '1', '-i', '-', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', String(RATE), '-c:a', 'aac', '-b:a', '40k', '-movflags', '+faststart', '-map_metadata', '-1', part], { input: Buffer.concat(chunks), maxBuffer: 1 << 28 });
      fs.renameSync(part, out);
      cues[p.id] = { v: p.v, dur: +t.toFixed(1), cues: marks };
    }
    const ids = new Set(list.map(p => p.id)), kept = Object.fromEntries(list.map(p => [p.id, cues[p.id]]));
    for (const f of fs.readdirSync(dir)) if (f.endsWith('.m4a') && !ids.has(f.slice(0, -4))) fs.rmSync(path.join(dir, f));
    fs.writeFileSync(path.join(dir, 'cues.json'), `{\n${Object.entries(kept).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n')}\n}\n`);
    const bytes = fs.readdirSync(dir).reduce((n, f) => n + fs.statSync(path.join(dir, f)).size, 0), secs = Object.values(kept).reduce((n, x) => n + x.dur, 0);
    console.log(`${c}: ${list.length} recordings, ${(secs / 60).toFixed(0)} minutes, ${(bytes / 1e6).toFixed(1)} MB`);
  }
}
