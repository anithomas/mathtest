// Build a lesson film: voice → timing → page → check → render → compress, with a poster and captions.
//   node build.mjs <film> --still 3,12.5     stills only, in work/<film>/snapshots/
//   node build.mjs <film>                    out/<film>.mp4, .jpg, .vtt
//   node build.mjs <film> --install          also copies them to the course's media folder
//   node build.mjs <film> --reuse            compress the last render again instead of rendering
import { createHash } from 'node:crypto';
import { execFile, execFileSync } from 'node:child_process';
import { promisify } from 'node:util';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as esbuild from 'esbuild';

const HERE = dirname(fileURLToPath(import.meta.url)), [name, ...rest] = process.argv.slice(2);
if (!/^[a-z0-9-]+$/.test(name || '')) { console.error('usage: node build.mjs <film> [--still s1,s2] [--install]'); process.exit(1); }
const opt = k => { const i = rest.indexOf('--' + k); return i < 0 ? null : (rest[i + 1] || ''); };
const film = await import(pathToFileURL(join(HERE, 'films', name + '.js')).href), M = film.meta;
const work = join(HERE, 'work', name), voiceDir = join(HERE, 'work', '_voice'), out = join(HERE, 'out');
const env = { ...process.env, DO_NOT_TRACK: '1', HYPERFRAMES_NO_TELEMETRY: '1' };
const HF = join(HERE, 'node_modules/.bin/hyperframes');
const hf = (args, o = {}) => execFileSync(HF, args, { env, stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1 << 28, ...o })?.toString();
const ff = args => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' });
const seconds = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString();
for (const d of [join(work, 'assets'), voiceDir, out]) mkdirSync(d, { recursive: true });

/* 1. the voice sets the clock: one file per line, kept until its words change */
const VOICE = M.voice || 'am_michael', SPEED = String(M.speed || .95);
const wavOf = L => join(voiceDir, createHash('sha1').update([VOICE, SPEED, L.say].join('|')).digest('hex').slice(0, 16) + '.wav');
const todo = film.script.filter(L => !existsSync(wavOf(L)));
await Promise.all([0, 1, 2].map(async () => {
  for (let L; (L = todo.shift());) {
    const wav = wavOf(L), raw = wav.replace('.wav', '.raw.wav'), trim = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse';
    await promisify(execFile)(HF, ['tts', L.say, '-v', VOICE, '-s', SPEED, '-o', raw], { env });
    ff(['-i', raw, '-af', `${trim},${trim}`, '-ar', '48000', wav]); rmSync(raw);
  }
}));
let clock = M.lead ?? .5; const cues = {}, lines = [];
for (const L of film.script) {
  const wav = wavOf(L);
  copyFileSync(wav, join(work, 'assets', L.id + '.wav'));
  const d = seconds(wav); clock += L.wait || 0; cues[L.id] = [+clock.toFixed(3), +d.toFixed(3)];
  lines.push({ ...L, start: clock, end: clock + d }); clock += d + (L.gap ?? .45);
}
const END = +(clock + (M.tail ?? 1.6)).toFixed(2);
const at = (id, u = 0) => { if (!cues[id]) throw new Error('no line called ' + id); return cues[id][0] + cues[id][1] * u; };
const beats = film.beats(at, END);

/* 2. sound effects, from the HyperFrames pack (Pixabay licence: fine inside a film, not as loose files in a repo) */
const SFX = process.env.SFX_DIR || join(homedir(), '.claude/skills/media-use/audio/assets/sfx');
const effects = film.sounds(beats).map(([f, t, v = .4], i) => {
  if (!existsSync(join(SFX, f + '.mp3'))) throw new Error(`sound "${f}" not found in ${SFX}: run "npx hyperframes skills update media-use" or set SFX_DIR`);
  copyFileSync(join(SFX, f + '.mp3'), join(work, 'assets', f + '.mp3'));
  return { id: 'fx' + i, f: f + '.mp3', t: Math.max(0, t), v, d: Math.min(seconds(join(SFX, f + '.mp3')), END - t) };
});

/* 3. the page */
await esbuild.build({ entryPoints: [join(HERE, 'page.js')], bundle: true, minify: true, format: 'iife', outfile: join(work, 'assets/film.js'), alias: { FILM: join(HERE, 'films', name + '.js') }, logLevel: 'warning' });
for (const f of ['Inter.woff2', 'Merriweather-Bold.woff2']) copyFileSync(join(HERE, '../../fonts', f), join(work, 'assets', f));
const audio = (id, src, t, d, v, lane) => `<audio id="${id}" class="clip" src="assets/${src}" data-start="${t.toFixed(3)}" data-duration="${d.toFixed(3)}" data-track-index="${lane}" data-volume="${v}"></audio>`;
writeFileSync(join(work, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${M.title}</title>
<style>${readFileSync(join(HERE, 'film.css'), 'utf8')}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${END}" data-width="1280" data-height="720" data-fps="30">
<div id="bg"></div><canvas id="gl" width="1280" height="720"></canvas><div id="words"></div>
${lines.map(l => audio('v-' + l.id, l.id + '.wav', l.start, l.end - l.start, 1, 2)).join('\n')}
${effects.map(e => audio(e.id, e.f, e.t, e.d, e.v, 3)).join('\n')}
</div>
<script>window.CUES = (() => { const c = ${JSON.stringify(cues)}; return { end: ${END}, at: (id, u = 0) => c[id][0] + c[id][1] * u }; })();</script>
<script src="assets/film.js"></script></body></html>`);
writeFileSync(join(work, 'hyperframes.json'), JSON.stringify({ name }));
console.log(`${name}: ${END} s,`, Object.entries(cues).map(([k, [s, d]]) => `${k} ${s.toFixed(1)}–${(s + d).toFixed(1)}`).join('  '));

/* 4. stills, or the film */
if (opt('still') != null) { console.log(hf(['snapshot', work, '--at', opt('still')]).trim().split('\n').slice(-3).join('\n')); process.exit(0); }
const raw = join(work, 'raw.mp4');
if (!(rest.includes('--reuse') && existsSync(raw))) hf(['render', work, '-o', raw, '--crf', '12', '--quiet'], { stdio: ['ignore', 'inherit', 'inherit'] });
const mp4 = join(out, name + '.mp4');
ff(['-i', raw, '-c:v', 'libx264', '-preset', 'slow', '-crf', '25', '-pix_fmt', 'yuv420p', '-g', '150', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', mp4]);
ff(['-ss', String(beats.poster ?? END - 1), '-i', raw, '-frames:v', '1', '-q:v', '4', join(out, name + '.jpg')]);

/* captions: the spoken words, split so each fits on two lines; "show" holds the written form with symbols */
const stamp = s => { const ms = Math.round(s * 1000); return `${String(Math.floor(ms / 60000)).padStart(2, '0')}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}.${String(ms % 1000).padStart(3, '0')}`; };
const vtt = ['WEBVTT', ''];
for (const l of lines) {
  const parts = (l.show || l.say).split(/(?<=[.?!:])\s+/).flatMap(s => { const w = s.split(' '), n = Math.ceil(s.length / 74), k = Math.ceil(w.length / n); return Array.from({ length: n }, (_, i) => w.slice(i * k, i * k + k).join(' ')).filter(Boolean); });
  const total = parts.reduce((a, p) => a + p.length, 0); let s = l.start;
  for (const p of parts) { const e = s + (l.end - l.start) * p.length / total; vtt.push(`${stamp(s)} --> ${stamp(p === parts.at(-1) ? e + .3 : e)}`, p, ''); s = e; }
}
writeFileSync(join(out, name + '.vtt'), vtt.join('\n'));
console.log(`out/${name}.mp4 ${(statSync(mp4).size / 1024).toFixed(0)} KB`);
if (rest.includes('--install')) { const dir = join(HERE, '../..', M.course, 'media'); mkdirSync(dir, { recursive: true }); for (const e of ['mp4', 'jpg', 'vtt']) copyFileSync(join(out, `${name}.${e}`), join(dir, `${M.file || name}.${e}`)); console.log('installed in ' + M.course + '/media'); }
