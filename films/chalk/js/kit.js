// Lesson-film helpers on top of the chalk engine: maths lines in the teacher's single-line hand, with the symbols
// the EMS font lacks (×, →, ½-style stacked fractions, superscript charges) drawn as chalk strokes, plus the
// bookkeeping every film needs (layers, readcheck boxes, camera shots, sound events).
import { clamp, lerp, eio } from '/core/lib.js';
import { Stroke, catmull } from './chalk.js';
import { writeLatin, latinWidth } from './hand.js';

export const needOf = txt => Math.max(1.5, txt.replace(/\s/g, '').length / 15 + 1.5);

export function makeFilm() {
  const S = [], TX = [], EV = [], T = {};
  let seed = 1;
  const add = (arr, layer, phase = 'pre') => { arr.forEach(s => { s.layer = layer; s.phase = phase; S.push(s); }); return arr; };
  const text = (id, txt, layer, strokes, t1 = 1e9, pad = 10) => {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const s of strokes) for (const [x, y] of s.pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    TX.push({ id, text: txt, layer, box: [x0 - pad, y0 - pad, x1 + pad, y1 + pad], t0: strokes[0].t0, t1 });
  };
  // one free chalk line through points (an arrow shaft, a tick, a bracket)
  const line = (pts, o, t0, dur) => {
    const s = new Stroke(o.smooth ? catmull(pts, 10) : pts, { kind: 'write', taper: .2, taperLen: .2, land: .6, skip: .14, endSpecks: true, specks: .6, seed: seed++ * 17.3, ...o });
    s.t0 = t0; s.t1 = t0 + dur; return s;
  };

  // A maths line. Characters the font has are written by it; the rest are chalk strokes sized from the cap height:
  //   × times · → arrow · ⁺ ⁻ superscript charge signs · ^ starts a raised run up to the next space or '_' (e.g. "e^-")
  //   {a/b} a stacked fraction (digits only)
  // o: color, colors {index: color} for single characters (index in the source string), hand, lspeed.
  function mline(src, x, by, cap, t, o = {}) {
    const out = []; let X = x;
    const w = Math.max(5, cap * .07), col = i => (o.colors && o.colors[i]) || o.color || (o.hand === 'child' ? 'kid' : 'white');
    const sym = (pts, i, d = .12) => { const s = line(pts, { w, color: col(i), taper: .08 }, t, d); out.push(s); t += d + .03; };
    let i = 0;
    while (i < src.length) {
      const c = src[i];
      if (c === '{') {                                          // stacked fraction {a/b}
        const j = src.indexOf('}', i), [a, b] = src.slice(i + 1, j).split('/'), fc = cap * .62, ci = o.colors && o.colors[i] ? o.colors[i] : col(i);
        const wa = latinWidth(a, fc), wb = latinWidth(b, fc), fw = Math.max(wa, wb) + cap * .2, cx = X + fw / 2 + cap * .08;
        const sa = writeLatin(a, cx - wa / 2, by - cap * .72, fc, t, { ...o, color: ci, seed: seed++ }); out.push(...sa); t = sa.end + .03;
        sym([[X + cap * .06, by - cap * .5], [X + fw + cap * .1, by - cap * .52]], -1, .12); out[out.length - 1].color = ci;
        const sb = writeLatin(b, cx - wb / 2, by + cap * .52, fc, t, { ...o, color: ci, seed: seed++ }); out.push(...sb); t = sb.end + .04;
        X += fw + cap * .3; i = j + 1; continue;
      }
      if (c === '^') {                                          // raised run
        let j = i + 1; while (j < src.length && src[j] !== ' ' && src[j] !== '_') j++;
        const run = src.slice(i + 1, j), sc = cap * .55, ry = by - cap * .62;
        for (let k = 0; k < run.length; k++) {
          const ch = run[k], ci = i + 1 + k;
          if (ch === '+') { const h = sc * .5, cx = X + h + sc * .1, cy = ry - h; sym([[cx - h, cy], [cx + h, cy]], ci, .08); sym([[cx, cy - h], [cx, cy + h]], ci, .08); X += 2 * h + sc * .3; }
          else if (ch === '-') { const h = sc * .5, cx = X + h + sc * .1, cy = ry - h; sym([[cx - h, cy], [cx + h, cy]], ci, .08); X += 2 * h + sc * .3; }
          else { const s = writeLatin(ch, X, ry, sc, t, { ...o, color: col(ci), seed: seed++ }); out.push(...s); t = s.end; X = s.x; }
        }
        i = j + (src[j] === '_' ? 1 : 0); continue;
      }
      if (c === '×') { const h = cap * .32, cx = X + h + cap * .12, cy = by - cap * .5; sym([[cx - h, cy - h], [cx + h, cy + h]], i, .1); sym([[cx + h, cy - h], [cx - h, cy + h]], i, .1); X += 2 * h + cap * .3; i++; continue; }
      if (c === '÷') {
        const h = cap * .32, cx = X + h + cap * .12, cy = by - cap * .5, r = cap * .07;
        sym([[cx - h, cy], [cx + h, cy]], i, .1);
        for (const dy of [-h * .7, h * .7]) { out.push(line([[cx - r * .6, cy + dy], [cx + r * .6, cy + dy + 1]], { w: w * 1.5, color: col(i), taper: 0 }, t, .04)); t += .07; }
        X += 2 * h + cap * .3; i++; continue;
      }
      if (c === '✓') { const h = cap * .5, x0 = X + cap * .15; sym([[x0, by - h * .9], [x0 + h * .45, by - h * .2], [x0 + h * 1.3, by - h * 2]], i, .2); X = x0 + h * 1.6; i++; continue; }
      if (c === '→') {
        const L = cap * 1.25, y = by - cap * .5, x0 = X + cap * .15, x1 = x0 + L, hd = cap * .3;
        sym([[x0, y], [x1, y - 3]], i, .16); sym([[x1 - hd, y - hd * .8], [x1, y - 3], [x1 - hd, y + hd * .8]], i, .1); X = x1 + cap * .35; i++; continue;
      }
      if (c === ' ') { X += cap * (o.space ?? .45); i++; continue; }
      const s = writeLatin(c, X, by, cap, t, { ...o, color: col(i), seed: seed++ }); out.push(...s); t = s.end; X = s.x; i++;
    }
    out.end = t; out.x = X; return out;
  }
  const width = (src, cap, o = {}) => mline(src, 0, 0, cap, 0, o).x;
  const centred = (src, cx, by, cap, t, o = {}) => mline(src, cx - width(src, cap, o) / 2, by, cap, t, o);

  // a closed chalk ring (a dot on a plot) and an outlined bar split into n parts with some parts hatched
  const ring = (cx, cy, r, color, t0, dur = .18) => { const P = []; for (let k = 0; k <= 24; k++) { const a = -Math.PI / 2 + k / 24 * 6.4; P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return line(P, { w: Math.max(6, r * .28), color, taper: .02 }, t0, dur); };
  function bar(x, y, w, h, n, shade, color, t0, o = {}) {
    const out = [], lw = o.w ?? 9; let t = t0;
    const seg = (pts, d, c = 'white') => { out.push(line(pts, { w: lw, color: c, taper: .04 }, t, d)); t += d + .04; };
    seg([[x, y], [x + w, y - 2], [x + w, y + h], [x, y + h + 2], [x, y]], .7);
    for (let k = 1; k < n; k++) seg([[x + w * k / n, y - 4], [x + w * k / n, y + h + 4]], .1);
    for (const k of shade) {                                // hatch the shaded parts: short diagonal strokes
      const x0 = x + w * k / n, x1 = x + w * (k + 1) / n, step = Math.max(24, (x1 - x0) / 6);
      for (let u = x0 - h; u < x1; u += step) { const a = [Math.max(x0 + 10, u), y + h - 10 - Math.max(0, x0 + 10 - u)], b = [Math.min(x1 - 10, u + h), y + 10 + Math.max(0, u + h - x1 + 10)]; if (b[0] > a[0] + 8) { out.push(line([a, b], { w: lw * .7, color, taper: .1 }, t, .05)); t += .055; } }
    }
    out.end = t; return out;
  }

  // camera: shots of keys [t, cx, cy, s] (world units, s for a 1920-wide frame), eased between keys, hard cuts between shots
  function camera(shots) {
    shots.forEach((s, i) => s.t1 = i + 1 < shots.length ? shots[i + 1].t0 : 1e9);
    return tt => {
      let i = 0; while (i + 1 < shots.length && tt >= shots[i + 1].t0) i++;
      const K = shots[i].keys; let k = 0; while (k + 1 < K.length - 1 && tt > K[k + 1][0]) k++;
      const a = K[k], b = K[Math.min(K.length - 1, k + 1)], u = b[0] > a[0] ? eio(clamp((tt - a[0]) / (b[0] - a[0]))) : 1;
      return { cx: lerp(a[1], b[1], u), cy: lerp(a[2], b[2], u), s: lerp(a[3], b[3], u), shot: i };
    };
  }
  function finish(o) {
    for (const st of S) if (st.t1 > 0 && st.t0 < o.DUR) EV.push({ t: +st.t0.toFixed(3), type: 'chalk', d: +(st.t1 - st.t0).toFixed(3), len: Math.round(st.len), color: st.color });
    EV.sort((a, b) => a.t - b.t);
    return { S, TX, EV, SUBS: [], T, slideX: () => 0, ...o };
  }
  return { S, TX, EV, T, add, text, line, mline, width, centred, camera, finish, ring, bar };
}
