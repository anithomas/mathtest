// LMCA · Inverse proportion. 4 people take 6 hours; a pupil scales the time down for 3 people (4.5 h). One wipe, the
// total work is found first (24) and shared by 3 (8 h). Second board: the same 24 squares as 4 rows of 6 and 3 rows of 8. Silent.
import { makeFilm, needOf } from '../js/kit.js';

export function build() {
  const K = makeFilm(), { add, text, centred, bar, T } = K;
  const LX = 1600, RX = 4800;
  let t = .4;
  const q = add(centred('4 people → 6 hours', LX, 400, 118, t, { lspeed: 30 }), 'FL'); text('q', '4 people → 6 hours', 'FL', q); t = q.end + .3;
  const q2 = add(centred('3 people → ?', LX, 620, 118, t, { lspeed: 30, colors: { 11: 'orange' } }), 'FL'); text('q2', '3 people → ?', 'FL', q2); t = q2.end + .5;
  const kid = add(centred('4.5 hours', LX, 880, 120, t, { hand: 'child', lspeed: 26 }), 'FL');
  T.kid = kid.end; T.wipe0 = kid.end + needOf('4.5 hours') + .3; T.wipe1 = T.wipe0 + .7;
  text('kid', '4.5 hours', 'FL', kid, T.wipe0 + .3); kid.forEach(s => s.wiped = true);
  const wipe = { t0: T.wipe0, t1: T.wipe1, w: 320, path: [[LX - 800, 780], [LX, 790], [LX + 800, 810], [LX + 850, 890], [LX, 960], [LX - 800, 970]] };
  t = T.wipe1 + .2;
  const a = add(centred('work: 4 × 6 = 24', LX, 880, 110, t, { lspeed: 34 }), 'FL', 'post'); text('a', 'work: 4 × 6 = 24', 'FL', a); t = a.end + .4;
  const b = add(centred('24 ÷ 3 = 8 hours', LX, 1120, 110, t, { lspeed: 34, colors: { 9: 'orange' } }), 'FL', 'post'); text('b', '24 ÷ 3 = 8 hours', 'FL', b);
  T.left = b.end; T.pan = T.left + needOf('work: 4 × 6 = 24 24 ÷ 3 = 8 hours') - .9;

  // the same 24 squares, shared two ways
  const U = 118, x0 = RX - 620;
  const block = (y, rows, cols, lab, color) => {
    for (let r = 0; r < rows; r++) t = add(bar(x0, y + r * U, cols * U, U - 14, cols, [], 'white', t, { w: 7 }), 'FR').end - .35;
    const l = add(centred(lab, x0 + cols * U + 400, y + rows * U / 2 + 30, 92, t + .4, { lspeed: 36, colors: color }), 'FR'); text('l' + rows, lab, 'FR', l); t = l.end + .4;
  };
  t = T.pan + .7;
  block(270, 4, 6, '4 × 6 = 24', {});
  block(850, 3, 8, '3 × 8 = 24', { 4: 'orange' });
  const r = add(centred('fewer people, more time', RX, 1440, 104, t + .2, { lspeed: 34 }), 'FR'); text('r', 'fewer people, more time', 'FR', r);
  T.wide = r.end + needOf('fewer people, more time');
  const DUR = +(T.wide + 3.2).toFixed(2);
  const camAt = K.camera([
    { t0: 0, keys: [[0, LX, 650, .9], [T.wipe1, LX, 760, .84], [T.pan, LX, 780, .84]] },
    { t0: T.pan, keys: [[T.pan, LX, 780, .84], [T.pan + .55, 4980, 860, .72], [T.wide, 4980, 880, .72], [T.wide + 1.6, 3200, 900, .29], [DUR, 3200, 900, .285]] },
  ]);
  return K.finish({ DUR, camAt, wipe, wet: null });
}
