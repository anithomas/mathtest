// Add the tutor's voice and captions to a film that has no sound.
//   node narrate.mjs <film|all> --from <folder of silent mp4 files>     writes out/<film>.mp4 and .vtt
//   node narrate.mjs <film|all> --from <folder> --install               also copies them to the course's media folder
// The voice is the same as in films/studio (read from its build script's default), and so are the requirements.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FILMS } from './lines.js';

const HERE = dirname(fileURLToPath(import.meta.url)), STUDIO = join(HERE, '../studio'), args = process.argv.slice(2), i = args.indexOf('--from');
const names = args[0] === 'all' ? Object.keys(FILMS) : [args[0]], from = i < 0 ? null : args[i + 1];
if (!from || !names.every(n => FILMS[n])) { console.error('usage: node narrate.mjs <film|all> --from <folder of silent films> [--install]\nfilms: ' + Object.keys(FILMS).join(', ')); process.exit(1); }
const VOICE = readFileSync(join(STUDIO, 'build.mjs'), 'utf8').match(/M\.voice \|\| '(\w+)'/)[1], SPEED = '0.95', FPS = 30, GAP = .3, TAIL = 1.4;
const voiceDir = join(STUDIO, 'work/_voice'), out = join(HERE, 'out'); for (const d of [voiceDir, out]) mkdirSync(d, { recursive: true });
const ff = a => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...a], { stdio: 'inherit' });
const probe = (f, e, s = []) => execFileSync('ffprobe', ['-v', 'error', ...s, '-show_entries', e, '-of', 'csv=p=0', f]).toString().trim();
const wavOf = say => join(voiceDir, createHash('sha1').update([VOICE, SPEED, say].join('|')).digest('hex').slice(0, 16) + '.wav');

const todo = [...new Set(names.flatMap(n => FILMS[n].lines.map(l => l[1])))].filter(s => !existsSync(wavOf(s)));
if (todo.length) execFileSync(process.env.HYPERFRAMES_PYTHON || 'python3', [join(STUDIO, 'tts.py')], { input: todo.map(say => JSON.stringify({ say, wav: wavOf(say), voice: VOICE, speed: SPEED })).join('\n'), stdio: ['pipe', 'inherit', 'inherit'] });

const stamp = s => new Date(Math.round(s * 1000)).toISOString().slice(11, 23);
for (const name of names) {
  const { course, lines } = FILMS[name], src = join(from, name + '.mp4');
  if (probe(src, 'stream=index', ['-select_streams', 'a'])) throw new Error(`${src} already has sound: use the silent film`);
  const film = +probe(src, 'format=duration'), holds = [], said = []; let shift = 0, free = 0;
  for (const [at, say, show = say] of lines) { // the picture waits at a line's time until the line before it is finished
    if (at >= film) throw new Error(`${name}: a line starts after the end of the film`);
    const wait = Math.max(0, free + (said.length ? GAP : 0) - (at + shift));
    if (wait > .02) { holds.push([at, wait]); shift += wait; }
    const start = at + shift, d = +probe(wavOf(say), 'format=duration'); said.push({ start, end: start + d, say, show }); free = start + d;
  }
  const end = Math.max(film + shift, free + TAIL), extra = end - film - shift;
  // every piece of film before a wait is followed by its own last frame, held
  const cuts = [0, ...holds.map(h => h[0]), film], n = holds.length + 1;
  const pieces = Array.from({ length: n }, (_, k) => `[v${k}]trim=${cuts[k]}:${cuts[k + 1] + (k === n - 1 ? 1 : 0)},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=${(k < n - 1 ? holds[k][1] : extra).toFixed(3)}[p${k}]`);
  const graph = [`[0:v]fps=${FPS},split=${n}${pieces.map((_, k) => `[v${k}]`).join('')}`, ...pieces, `${pieces.map((_, k) => `[p${k}]`).join('')}concat=n=${n}:v=1:a=0[v]`,
    ...said.map((l, k) => `[${k + 1}:a]adelay=${Math.round(l.start * 1000)}:all=1[a${k}]`), `${said.map((_, k) => `[a${k}]`).join('')}amix=inputs=${said.length}:normalize=0,apad,atrim=0:${end.toFixed(3)},loudnorm=I=-16:TP=-1.5:LRA=11[a]`].join(';');
  const mp4 = join(out, name + '.mp4');
  ff(['-i', src, ...said.flatMap(l => ['-i', wavOf(l.say)]), '-filter_complex', graph, '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '28', '-pix_fmt', 'yuv420p', '-g', '150', '-ar', '48000', '-c:a', 'aac', '-b:a', '96k', '-t', end.toFixed(3), '-movflags', '+faststart', mp4]);
  const vtt = ['WEBVTT', ''];
  for (const l of said) {
    const parts = l.show.split(/(?<=[.?!:])\s+/).flatMap(s => { const w = s.split(' '), m = Math.ceil(s.length / 74), k = Math.ceil(w.length / m); return Array.from({ length: m }, (_, j) => w.slice(j * k, j * k + k).join(' ')).filter(Boolean); });
    const total = parts.reduce((a, p) => a + p.length, 0); let s = l.start;
    parts.forEach((p, j) => { const e = s + (l.end - l.start) * p.length / total; vtt.push(`${stamp(s)} --> ${stamp(j === parts.length - 1 ? e + .25 : e)}`, p, ''); s = e; });
  }
  writeFileSync(join(out, name + '.vtt'), vtt.join('\n'));
  console.log(`${name}: ${film.toFixed(1)} s → ${end.toFixed(1)} s, waits ${holds.map(h => `${h[1].toFixed(1)}@${h[0]}`).join(' ') || 'none'}, ${(statSync(mp4).size / 1024).toFixed(0)} KB`);
  if (args.includes('--install')) for (const e of ['mp4', 'vtt']) copyFileSync(join(out, `${name}.${e}`), join(HERE, '../..', course, 'media', `${name}.${e}`));
}
