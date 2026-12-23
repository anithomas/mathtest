// MCR3U · What f(2x) does. A pupil says "2x, so twice as wide"; one wipe, the board writes half as wide, then draws
// y = x² and y = (2x)² on the second board: the same height is reached at half the x. Silent; the board carries the words.
import { makeFilm, needOf } from '../js/kit.js';

export function build() {
  const K = makeFilm(), { add, text, mline, centred, line, ring, T } = K;
  const LX = 1600, RX = 4800;
  let t = .4;
  const h = add(centred('y = f(x)  →  y = f(2x)', LX, 470, 124, t, { lspeed: 32, colors: { 19: 'orange' } }), 'FL'); text('h', 'y = f(x) → y = f(2x)', 'FL', h); t = h.end + .5;
  const kid = add(centred('twice as wide !', LX, 820, 126, t, { hand: 'child', lspeed: 26 }), 'FL');
  T.wipe0 = kid.end + needOf('twice as wide !') + .5; T.wipe1 = T.wipe0 + .7;
  text('kid', 'twice as wide !', 'FL', kid, T.wipe0 + .3); kid.forEach(s => s.wiped = true);
  const wipe = { t0: T.wipe0, t1: T.wipe1, w: 330, path: [[LX - 720, 720], [LX, 730], [LX + 720, 750], [LX + 760, 830], [LX, 900], [LX - 720, 910]] };
  t = T.wipe1 + .2;
  const a1 = add(centred('half as wide', LX, 820, 130, t, { lspeed: 30, color: 'orange' }), 'FL', 'post'); text('a1', 'half as wide', 'FL', a1); t = a1.end + .5;
  const a2 = add(centred('divide every x by 2', LX, 1090, 104, t, { lspeed: 34 }), 'FL', 'post'); text('a2', 'divide every x by 2', 'FL', a2);
  T.pan = a2.end + needOf('half as wide divide every x by 2') - .6;

  // second board: y = x² (white) and y = (2x)² (orange) on one pair of axes, 88 units per x-step and 52 per y-step
  t = T.pan + .7;
  const OX = 4260, OY = 1390, U = 118, V = 52, P = (x, y) => [OX + x * U, OY - y * V];
  const ax = [line([P(-4.9, 0), P(4.9, 0)], { w: 7, color: 'white', taper: .04 }, t, .3), line([P(0, -.8), P(0, 18.6)], { w: 7, color: 'white', taper: .04 }, t + .35, .3)];
  add(ax, 'FR'); t += .9;
  const curve = (k, color) => { const pts = []; for (let i = -40; i <= 40; i++) { const x = i / 40 * 4.15 / k; pts.push(P(x, (k * x) ** 2)); } return line(pts, { w: 10, color, taper: .06 }, t, 1.3); };
  add([curve(1, 'white')], 'FR'); t += 1.45;
  const l1 = add(mline('y = x^2', 4930, 640, 92, t, { lspeed: 34 }), 'FR'); text('l1', 'y = x²', 'FR', l1); t = l1.end + .4;
  add([curve(2, 'orange')], 'FR'); t += 1.45;
  const l2 = add(mline('y = (2x)^2', 4930, 830, 92, t, { lspeed: 34, color: 'orange' }), 'FR'); text('l2', 'y = (2x)²', 'FR', l2); t = l2.end + .6;
  // the same height, 16: x = 4 on the first curve, x = 2 on the second
  add([ring(...P(4, 16), 26, 'white', t), ring(...P(2, 16), 26, 'orange', t + .25)], 'FR'); t += .7;
  const r1 = add(mline('height 16', 4930, 1060, 84, t, { lspeed: 34 }), 'FR'); text('r1', 'height 16', 'FR', r1); t = r1.end + .35;
  const r2 = add(mline('x = 4  →  x = 2', 4930, 1230, 92, t, { lspeed: 34, colors: { 14: 'orange' } }), 'FR'); text('r2', 'x = 4 → x = 2', 'FR', r2);
  T.wide = r2.end + needOf('y = x² y = (2x)² height 16 x = 4 → x = 2') - .4;
  const DUR = +(T.wide + 3.4).toFixed(2);
  const camAt = K.camera([
    { t0: 0, keys: [[0, LX, 650, .9], [T.wipe1, LX, 760, .84], [T.pan, LX, 780, .84]] },
    { t0: T.pan, keys: [[T.pan, LX, 780, .84], [T.pan + .55, 4860, 915, .74], [T.wide, 4860, 915, .74], [T.wide + 1.6, 3200, 900, .29], [DUR, 3200, 900, .285]] },
  ]);
  return K.finish({ DUR, camAt, wipe, wet: null });
}
