// MPT · Double the sides, double the area? A 3 by 3 square has area 9; a pupil says doubling the sides gives 18;
// one wipe, the board writes 36 (four times), and the second board shows the 6 by 6 square made of four 3 by 3 squares.
import { makeFilm, needOf } from '../js/kit.js';

export function build() {
  const K = makeFilm(), { add, text, centred, line, T } = K;
  const LX = 1600, RX = 4800;
  let t = .4;
  const s1 = add(centred('3 × 3 square: area 9', LX, 430, 108, t, { lspeed: 30 }), 'FL'); text('s1', '3 × 3 square: area 9', 'FL', s1); t = s1.end + .4;
  const s2 = add(centred('double the sides: 6 × 6', LX, 650, 108, t, { lspeed: 30 }), 'FL'); text('s2', 'double the sides: 6 × 6', 'FL', s2); t = s2.end + .5;
  const kid = add(centred('area doubles to 18', LX, 950, 116, t, { hand: 'child', lspeed: 26 }), 'FL');
  T.kid = kid.end; T.wipe0 = kid.end + needOf('area doubles to 18') + .2; T.wipe1 = T.wipe0 + .7;
  text('kid', 'area doubles to 18', 'FL', kid, T.wipe0 + .3); kid.forEach(s => s.wiped = true);
  const wipe = { t0: T.wipe0, t1: T.wipe1, w: 320, path: [[LX - 800, 850], [LX, 860], [LX + 800, 880], [LX + 850, 960], [LX, 1030], [LX - 800, 1040]] };
  t = T.wipe1 + .2;
  const a1 = add(centred('area = 36  (× 4)', LX, 950, 116, t, { lspeed: 30, colors: { 7: 'orange', 8: 'orange', 12: 'orange', 14: 'orange' } }), 'FL', 'post'); text('a1', 'area = 36 (× 4)', 'FL', a1);
  T.left = a1.end; T.pan = T.left + needOf('area = 36 (× 4)') + .2;

  // second board: a 6 by 6 square split into four 3 by 3 squares, each labelled 9
  const S = 330, X0 = RX - S, Y0 = 480;
  t = T.pan + .7;
  const sq = (pts, d, c = 'white') => { add([line(pts, { w: 10, color: c, taper: .04 }, t, d)], 'FR'); t += d + .05; };
  sq([[X0, Y0], [X0 + 2 * S, Y0 - 3], [X0 + 2 * S, Y0 + 2 * S], [X0, Y0 + 2 * S + 3], [X0, Y0]], .9);
  sq([[X0 + S, Y0 - 6], [X0 + S, Y0 + 2 * S + 6]], .25, 'orange');
  sq([[X0 - 6, Y0 + S], [X0 + 2 * S + 6, Y0 + S + 2]], .25, 'orange');
  for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const n = add(centred('9', X0 + S * i + S / 2, Y0 + S * j + S / 2 + 45, 110, t, { lspeed: 40 }), 'FR'); text('n' + i + j, '9', 'FR', n); t = n.end + .15; }
  const l6 = add(centred('6', RX, Y0 - 60, 90, t, { lspeed: 40 }), 'FR'); text('l6', '6', 'FR', l6); t = l6.end + .5;
  const r1 = add(centred('4 squares of 9 = 36', RX, Y0 + 2 * S + 230, 100, t, { lspeed: 34 }), 'FR'); text('r1', '4 squares of 9 = 36', 'FR', r1); t = r1.end + .4;
  const r2 = add(centred('sides × 2 → area × 4', RX, Y0 + 2 * S + 420, 100, t, { lspeed: 34, colors: { 17: 'orange', 19: 'orange' } }), 'FR'); text('r2', 'sides × 2 → area × 4', 'FR', r2);
  T.wide = r2.end + needOf('4 squares of 9 = 36 sides × 2 → area × 4') - .6;
  const DUR = +(T.wide + 3.2).toFixed(2);
  const camAt = K.camera([
    { t0: 0, keys: [[0, LX, 650, .9], [T.wipe1, LX, 760, .84], [T.pan, LX, 780, .84]] },
    { t0: T.pan, keys: [[T.pan, LX, 780, .84], [T.pan + .55, 4800, 1000, .58], [T.wide, 4800, 1010, .58], [T.wide + 1.6, 3200, 900, .29], [DUR, 3200, 900, .285]] },
  ]);
  return K.finish({ DUR, camAt, wipe, wet: null });
}
