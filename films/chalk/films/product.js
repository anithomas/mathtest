// MCV4U · The product rule. A pupil differentiates x² × x³ factor by factor (2x × 3x²); one wipe, the board writes the
// two-term rule, and the second board checks it against x⁵, whose derivative is 5x⁴. Silent.
import { makeFilm, needOf } from '../js/kit.js';

export function build() {
  const K = makeFilm(), { add, text, centred, T } = K;
  const LX = 1600, RX = 4800;
  let t = .4;
  const h1 = add(centred('y = x^2 × x^3', LX, 430, 124, t, { lspeed: 30 }), 'FL'); text('h1', 'y = x² × x³', 'FL', h1); t = h1.end + .3;
  const h2 = add(centred('derivative = ?', LX, 630, 104, t, { lspeed: 32 }), 'FL'); text('h2', 'derivative = ?', 'FL', h2); t = h2.end + .5;
  const kid = add(centred('2x × 3x^2', LX, 920, 124, t, { hand: 'child', lspeed: 26 }), 'FL');
  T.kid = kid.end; T.wipe0 = kid.end + needOf('2x × 3x²') + .4; T.wipe1 = T.wipe0 + .7;
  text('kid', '2x × 3x²', 'FL', kid, T.wipe0 + .3); kid.forEach(s => s.wiped = true);
  const wipe = { t0: T.wipe0, t1: T.wipe1, w: 340, path: [[LX - 700, 800], [LX, 820], [LX + 700, 840], [LX + 750, 920], [LX, 1000], [LX - 700, 1010]] };
  t = T.wipe1 + .2;
  const a1 = add(centred('2x × x^3 + x^2 × 3x^2', LX, 920, 116, t, { lspeed: 30, colors: { 0: 'orange', 1: 'orange', 17: 'orange', 18: 'orange', 20: 'orange' } }), 'FL', 'post'); text('a1', '2x × x³ + x² × 3x²', 'FL', a1); t = a1.end + .5;
  const a2 = add(centred('one factor changes at a time', LX, 1160, 92, t, { lspeed: 34 }), 'FL', 'post'); text('a2', 'one factor changes at a time', 'FL', a2);
  T.left = a2.end; T.pan = T.left + needOf('2x × x³ + x² × 3x² one factor changes at a time') - 1.0;

  // second board: multiply first, differentiate, and compare the two answers
  t = T.pan + .7;
  const line = (id, src, y, cap, plain, o = {}) => { const s = add(centred(src, RX, y, cap, t, { lspeed: 34, ...o }), 'FR'); text(id, plain, 'FR', s); t = s.end + .4; return s; };
  line('r1', 'check: x^2 × x^3 = x^5', 500, 100, 'check: x² × x³ = x⁵');
  line('r2', 'derivative = 5x^4', 690, 104, 'derivative = 5x⁴'); t += .3;
  line('r3', '2x^4 + 3x^4 = 5x^4 ✓', 960, 104, '2x⁴ + 3x⁴ = 5x⁴', { colors: { 0: 'orange', 1: 'orange', 3: 'orange', 7: 'orange', 8: 'orange', 10: 'orange' } }); t += .3;
  const last = line('r4', 'but 2x × 3x^2 = 6x^3', 1230, 96, 'but 2x × 3x² = 6x³', { hand: 'child' });
  T.wide = last.end + needOf('check: x² × x³ = x⁵ derivative = 5x⁴ 2x⁴ + 3x⁴ = 5x⁴') - .8;
  const DUR = +(T.wide + 3.2).toFixed(2);
  const camAt = K.camera([
    { t0: 0, keys: [[0, LX, 680, .86], [T.wipe1, LX, 780, .8], [T.pan, LX, 800, .8]] },
    { t0: T.pan, keys: [[T.pan, LX, 800, .8], [T.pan + .55, RX, 860, .68], [T.wide, RX, 870, .68], [T.wide + 1.6, 3200, 900, .29], [DUR, 3200, 900, .285]] },
  ]);
  return K.finish({ DUR, camAt, wipe, wet: null });
}
