// SCH4U · Q vs K. K = 49 and Q = 25: a pupil writes "Q < K, so it shifts left"; one wipe, the board says it goes
// forward (right) and makes more product, then a number line shows Q climbing toward K. Silent.
import { makeFilm, needOf } from '../js/kit.js';

export function build() {
  const K = makeFilm(), { add, text, centred, ring, line, T } = K;
  const LX = 1600, RX = 4800;
  let t = .4;
  const k = add(centred('K = 49', LX, 430, 150, t, { lspeed: 30, colors: { 0: 'orange' } }), 'FL'); text('k', 'K = 49', 'FL', k); t = k.end + .4;
  const q = add(centred('Q = 25', LX, 650, 150, t, { lspeed: 30 }), 'FL'); text('q', 'Q = 25', 'FL', q); t = q.end + .5;
  const kid = add(centred('Q < K so it shifts left', LX, 950, 112, t, { hand: 'child', lspeed: 26 }), 'FL');
  T.kid = kid.end; T.wipe0 = kid.end + needOf('Q < K so it shifts left') + .2; T.wipe1 = T.wipe0 + .7;
  text('kid', 'Q < K so it shifts left', 'FL', kid, T.wipe0 + .3); kid.forEach(s => s.wiped = true);
  const wipe = { t0: T.wipe0, t1: T.wipe1, w: 320, path: [[LX - 900, 850], [LX, 860], [LX + 900, 880], [LX + 950, 960], [LX, 1030], [LX - 900, 1040]] };
  t = T.wipe1 + .2;
  const a1 = add(centred('Q < K → goes forward', LX, 950, 112, t, { lspeed: 34, colors: { 13: 'orange', 14: 'orange', 15: 'orange', 16: 'orange', 17: 'orange', 18: 'orange', 19: 'orange' } }), 'FL', 'post'); text('a1', 'Q < K → goes forward', 'FL', a1); t = a1.end + .5;
  const a2 = add(centred('makes more product', LX, 1200, 104, t, { lspeed: 34 }), 'FL', 'post'); text('a2', 'makes more product', 'FL', a2);
  T.left = a2.end; T.pan = T.left + needOf('Q < K → goes forward makes more product') - 1.0;

  // right panel: a number line of Q; K marked in orange; Q starts at 25 and an arrow carries it to 49
  const NX = 3500, U = 34, NY = 640, px = v => NX + v * U;
  t = T.pan + .7;
  add([line([[px(0) - 40, NY], [px(80) + 60, NY - 4]], { w: 9, color: 'white', taper: .05 }, t, .5)], 'FR'); t += .55;
  for (const v of [0, 25, 49]) { add([line([[px(v), NY - 28], [px(v), NY + 28]], { w: 8, color: v === 49 ? 'orange' : 'white' }, t, .06)], 'FR'); const n = add(centred(String(v), px(v), NY + 130, 70, t + .07, { lspeed: 40, color: v === 49 ? 'orange' : 'white' }), 'FR'); t = n.end + .04; }
  const kl = add(centred('K', px(49), NY - 90, 80, t + .1, { lspeed: 40, color: 'orange' }), 'FR'); text('kl', 'K', 'FR', kl); t = kl.end + .3;
  add([ring(px(25), NY - 70, 34, 'white', t)], 'FR'); const ql = add(centred('Q', px(25), NY - 140, 80, t + .2, { lspeed: 40 }), 'FR'); text('ql', 'Q', 'FR', ql); t = ql.end + .4;
  add([line([[px(25) + 50, NY - 70], [px(49) - 50, NY - 72]], { w: 9, color: 'white', taper: .1 }, t, .5)], 'FR'); t += .55;
  add([line([[px(49) - 80, NY - 100], [px(49) - 50, NY - 72], [px(49) - 80, NY - 44]], { w: 9, color: 'white', taper: .1 }, t, .15)], 'FR'); t += .4;
  const r1 = add(centred('Q < K: forward', RX, 1080, 96, t, { lspeed: 36 }), 'FR'); text('r1', 'Q < K: forward', 'FR', r1); t = r1.end + .3;
  const r2 = add(centred('Q > K: reverse', RX, 1260, 96, t, { lspeed: 36 }), 'FR'); text('r2', 'Q > K: reverse', 'FR', r2); t = r2.end + .3;
  const r3 = add(centred('Q = K: at equilibrium', RX, 1440, 96, t, { lspeed: 36 }), 'FR'); text('r3', 'Q = K: at equilibrium', 'FR', r3);
  T.wide = r3.end + needOf('Q < K: forward Q > K: reverse Q = K: at equilibrium') - .8;
  const DUR = +(T.wide + 3.2).toFixed(2);
  const camAt = K.camera([
    { t0: 0, keys: [[0, LX, 650, .9], [T.wipe1, LX, 780, .84], [T.pan, LX, 800, .84]] },
    { t0: T.pan, keys: [[T.pan, LX, 800, .84], [T.pan + .55, 4880, 1000, .58], [T.wide, 4880, 1010, .58], [T.wide + 1.6, 3200, 900, .29], [DUR, 3200, 900, .285]] },
  ]);
  return K.finish({ DUR, camAt, wipe, wet: null });
}
