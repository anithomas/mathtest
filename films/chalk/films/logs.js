// MHF4U · Laws of logarithms. A pupil writes log(a + b) = log a + log b; one wipe, the board writes the real law
// log(ab) = log a + log b, then checks it with 100 and 1000 on the second board. Silent.
import { makeFilm, needOf } from '../js/kit.js';

export function build() {
  const K = makeFilm(), { add, text, centred, T } = K;
  const LX = 1600, RX = 4800;
  let t = .4;
  const h = add(centred('log a + log b = ?', LX, 470, 130, t, { lspeed: 30 }), 'FL'); text('h', 'log a + log b = ?', 'FL', h); t = h.end + .5;
  const kid = add(centred('log(a + b)', LX, 820, 130, t, { hand: 'child', lspeed: 26 }), 'FL');
  T.kid = kid.end; T.wipe0 = kid.end + needOf('log(a + b)') + .4; T.wipe1 = T.wipe0 + .7;
  text('kid', 'log(a + b)', 'FL', kid, T.wipe0 + .3); kid.forEach(s => s.wiped = true);
  const wipe = { t0: T.wipe0, t1: T.wipe1, w: 320, path: [[LX - 700, 720], [LX, 730], [LX + 700, 750], [LX + 750, 830], [LX, 900], [LX - 700, 910]] };
  t = T.wipe1 + .2;
  const a1 = add(centred('log(a × b)', LX, 820, 130, t, { lspeed: 30, colors: { 4: 'orange', 6: 'orange', 8: 'orange' } }), 'FL', 'post'); text('a1', 'log(a × b)', 'FL', a1); t = a1.end + .5;
  const a2 = add(centred('adding logs = multiplying', LX, 1080, 100, t, { lspeed: 34 }), 'FL', 'post'); text('a2', 'adding logs = multiplying', 'FL', a2);
  T.left = a2.end; T.pan = T.left + needOf('log(a × b) adding logs = multiplying') - 1.0;

  // second board: check with a = 100, b = 1000
  t = T.pan + .7;
  const r1 = add(centred('log 100 + log 1000', RX, 520, 104, t, { lspeed: 34 }), 'FR'); text('r1', 'log 100 + log 1000', 'FR', r1); t = r1.end + .3;
  const r2 = add(centred('= 2 + 3 = 5', RX, 700, 104, t, { lspeed: 34 }), 'FR'); text('r2', '= 2 + 3 = 5', 'FR', r2); t = r2.end + .6;
  const r3 = add(centred('log(100 × 1000)', RX, 960, 104, t, { lspeed: 34, colors: { 8: 'orange' } }), 'FR'); text('r3', 'log(100 × 1000)', 'FR', r3); t = r3.end + .3;
  const r4 = add(centred('= log 100000 = 5 ✓', RX, 1140, 104, t, { lspeed: 34 }), 'FR'); text('r4', '= log 100000 = 5', 'FR', r4); t = r4.end + .6;
  const r5 = add(centred('but log 1100 is about 3', RX, 1400, 96, t, { lspeed: 34, hand: 'child' }), 'FR'); text('r5', 'but log 1100 is about 3', 'FR', r5);
  T.wide = r5.end + needOf('log 100 + log 1000 = 2 + 3 = 5 log(100 × 1000) = log 100000 = 5') - 1.2;
  const DUR = +(T.wide + 3.2).toFixed(2);
  const camAt = K.camera([
    { t0: 0, keys: [[0, LX, 650, .9], [T.wipe1, LX, 760, .84], [T.pan, LX, 780, .84]] },
    { t0: T.pan, keys: [[T.pan, LX, 780, .84], [T.pan + .55, 4800, 960, .62], [T.wide, 4800, 970, .62], [T.wide + 1.6, 3200, 900, .29], [DUR, 3200, 900, .285]] },
  ]);
  return K.finish({ DUR, camAt, wipe, wet: null });
}
