// LMCA · One outlier and the mean. Data 4, 5, 5, 6, 30: a pupil guesses the mean is about 5; one wipe, the mean is
// worked out (10), the median stays 5, and a dot plot shows the 30 dragging the mean. Silent.
import { makeFilm, needOf } from '../js/kit.js';

export function build() {
  const K = makeFilm(), { add, text, mline, centred, ring, line, T } = K;
  const LX = 1600, RX = 4800;
  let t = .4;
  const d = add(centred('4,  5,  5,  6,  30', LX, 470, 150, t, { lspeed: 30, colors: { 16: 'orange', 17: 'orange' } }), 'FL'); text('d', '4, 5, 5, 6, 30', 'FL', d); t = d.end + .5;
  const kid = add(centred('mean is about 5', LX, 800, 116, t, { hand: 'child', lspeed: 26 }), 'FL');
  T.kid = kid.end; T.wipe0 = kid.end + needOf('mean is about 5') + .2; T.wipe1 = T.wipe0 + .7;
  text('kid', 'mean is about 5', 'FL', kid, T.wipe0 + .3); kid.forEach(s => s.wiped = true);
  const wipe = { t0: T.wipe0, t1: T.wipe1, w: 320, path: [[LX - 800, 700], [LX, 710], [LX + 800, 730], [LX + 850, 810], [LX, 880], [LX - 800, 890]] };
  t = T.wipe1 + .2;
  const m = add(centred('mean = 50 ÷ 5 = 10', LX, 800, 116, t, { lspeed: 34 }), 'FL', 'post'); text('m', 'mean = 50 ÷ 5 = 10', 'FL', m); t = m.end + .5;
  const md = add(centred('median = 5', LX, 1060, 116, t, { lspeed: 34 }), 'FL', 'post'); text('md', 'median = 5', 'FL', md);
  T.left = md.end; T.pan = T.left + needOf('mean = 50 ÷ 5 = 10 median = 5') - 1.0;

  // a dot plot on the right panel: 0 to 30, the outlier in orange, then the median and the mean marked under the line
  const NX = 3450, U = 95, NY = 880, px = v => NX + v * U;
  t = T.pan + .7;
  add([line([[px(0) - 40, NY], [px(30) + 60, NY - 4]], { w: 9, color: 'white', taper: .05 }, t, .5)], 'FR'); t += .55;
  for (const v of [0, 10, 20, 30]) { add([line([[px(v), NY - 28], [px(v), NY + 28]], { w: 8, color: 'white' }, t, .06)], 'FR'); const n = add(centred(String(v), px(v), NY + 130, 70, t + .07, { lspeed: 40 }), 'FR'); t = n.end + .04; }
  t += .3;
  const stack = {}; for (const v of [4, 5, 5, 6, 30]) { const k = stack[v] = (stack[v] || 0) + 1; add([ring(px(v), NY - 66 - (k - 1) * 84, 34, v === 30 ? 'orange' : 'white', t)], 'FR'); t += .3; }
  t += .3;
  const mark = (v, lab, t0, dy = 0) => { add([line([[px(v), NY + 190], [px(v), NY + 260 + dy]], { w: 8, color: 'white' }, t0, .1)], 'FR'); const l = add(centred(lab, px(v), NY + 360 + dy, 70, t0 + .12, { lspeed: 40 }), 'FR'); text('mk' + v, lab, 'FR', l); return l.end; };
  t = mark(5, 'median', t) + .4;
  t = mark(10, 'mean', t, 120) + .6;
  const r = add(centred('an outlier drags the mean', RX, 1550, 104, t, { lspeed: 34 }), 'FR'); text('r', 'an outlier drags the mean', 'FR', r);
  T.wide = r.end + needOf('an outlier drags the mean');
  const DUR = +(T.wide + 3.2).toFixed(2);
  const camAt = K.camera([
    { t0: 0, keys: [[0, LX, 650, .9], [T.wipe1, LX, 760, .84], [T.pan, LX, 780, .84]] },
    { t0: T.pan, keys: [[T.pan, LX, 780, .84], [T.pan + .55, 4880, 1080, .6], [T.wide, 4880, 1090, .6], [T.wide + 1.6, 3200, 900, .29], [DUR, 3200, 900, .285]] },
  ]);
  return K.finish({ DUR, camAt, wipe, wet: null });
}
