// MCV4U · From secant to tangent. "Slope of y = x² at x = 1?" A pupil has only one point and writes 0 ÷ 0; one wipe, the
// board adds a second point at 1 + h. On the second board secant lines turn toward the tangent as h shrinks: 3, 2.1, 2.01 → 2. Silent.
import { makeFilm, needOf } from '../js/kit.js';

export function build() {
  const K = makeFilm(), { add, text, centred, mline, line, ring, T } = K;
  const LX = 1600, RX = 4800;
  let t = .4;
  const h1 = add(centred('slope of y = x^2', LX, 430, 116, t, { lspeed: 30 }), 'FL'); text('h1', 'slope of y = x²', 'FL', h1); t = h1.end + .2;
  const h2 = add(centred('at x = 1 ?', LX, 620, 116, t, { lspeed: 30 }), 'FL'); text('h2', 'at x = 1 ?', 'FL', h2); t = h2.end + .5;
  const kid = add(centred('one point: 0 ÷ 0', LX, 920, 112, t, { hand: 'child', lspeed: 26 }), 'FL');
  T.kid = kid.end; T.wipe0 = kid.end + needOf('one point: 0 ÷ 0') + .3; T.wipe1 = T.wipe0 + .7;
  text('kid', 'one point: 0 ÷ 0', 'FL', kid, T.wipe0 + .3); kid.forEach(s => s.wiped = true);
  const wipe = { t0: T.wipe0, t1: T.wipe1, w: 340, path: [[LX - 750, 800], [LX, 820], [LX + 750, 840], [LX + 800, 920], [LX, 1000], [LX - 750, 1010]] };
  t = T.wipe1 + .2;
  const a1 = add(centred('add a second point', LX, 900, 108, t, { lspeed: 30 }), 'FL', 'post'); text('a1', 'add a second point', 'FL', a1); t = a1.end + .2;
  const a2 = add(centred('at x = 1 + h', LX, 1080, 108, t, { lspeed: 30, colors: { 11: 'orange' } }), 'FL', 'post'); text('a2', 'at x = 1 + h', 'FL', a2);
  T.left = a2.end; T.pan = T.left + needOf('add a second point at x = 1 + h') - .4;

  // second board: the curve on the left half, the slopes on the right half
  const X = x => 3900 + x * 410, Y = y => 1250 - y * 150;
  t = T.pan + .7;
  const draw = (pts, o, d) => { add([line(pts, { w: 9, taper: .04, ...o }, t, d)], 'FR'); t += d + .08; };
  draw([[X(-.15), Y(0)], [X(2.4), Y(0) - 3]], {}, .3);
  draw([[X(0), Y(-.8)], [X(0) + 2, Y(4.7)]], {}, .3);
  draw(Array.from({ length: 12 }, (_, i) => [X(i * .2), Y((i * .2) ** 2)]).filter(p => p[1] > Y(4.6)), { smooth: true, w: 11 }, .8);
  add([ring(X(1), Y(1), 18, 'white', t)], 'FR'); t += .3;
  const secant = (h, color) => { const m = 2 + h, f = x => 1 + m * (x - 1); draw([[X(.3), Y(f(.3))], [X(2.2), Y(f(2.2))]], { color, w: 8 }, .4); };
  const TX0 = 5000, row = (id, src, y, o = {}) => { const s = add(mline(src, TX0, y, 88, t, { lspeed: 34, ...o }), 'FR'); text(id, src, 'FR', s); t = s.end + .35; return s; };
  secant(1, 'white'); add([ring(X(2), Y(4), 18, 'white', t)], 'FR'); t += .25;
  row('r1', 'h = 1: slope 3', 560); t += .2;
  secant(.5, 'white'); row('r2', 'h = 0.5: slope 2.5', 740); t += .2;
  row('r3', 'h = 0.01: slope 2.01', 920); t += .3;
  secant(0, 'orange');
  const last = row('r4', 'h → 0: slope 2', 1180, { color: 'orange' });
  T.wide = last.end + needOf('h = 1: slope 3 h = 0.5: slope 2.5 h = 0.01: slope 2.01 h → 0: slope 2') - .8;
  const DUR = +(T.wide + 3.2).toFixed(2);
  const camAt = K.camera([
    { t0: 0, keys: [[0, LX, 680, .86], [T.wipe1, LX, 760, .82], [T.pan, LX, 780, .82]] },
    { t0: T.pan, keys: [[T.pan, LX, 780, .82], [T.pan + .55, 4870, 890, .6], [T.wide, 4870, 890, .6], [T.wide + 1.6, 3200, 900, .29], [DUR, 3200, 900, .285]] },
  ]);
  return K.finish({ DUR, camAt, wipe, wet: null });
}
