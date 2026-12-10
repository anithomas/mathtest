// LMCA · Markup vs profit margin. Cost $40, sold for $50, profit $10. A pupil says markup and margin are both 25%;
// one wipe, and the board divides by the cost for one and by the selling price for the other. Silent.
import { makeFilm, needOf } from '../js/kit.js';

export function build() {
  const K = makeFilm(), { add, text, centred, T } = K;
  const LX = 1600, RX = 4800;
  let t = .4;
  const a = add(centred('cost $40    sell $50', LX, 420, 124, t, { lspeed: 32 }), 'FL'); text('a', 'cost $40 sell $50', 'FL', a); t = a.end + .4;
  const b = add(centred('profit = $10', LX, 650, 124, t, { lspeed: 32 }), 'FL'); text('b', 'profit = $10', 'FL', b); t = b.end + .5;
  const kid = add(centred('markup = margin = 25%', LX, 960, 108, t, { hand: 'child', lspeed: 26 }), 'FL');
  T.kid = kid.end; T.wipe0 = kid.end + needOf('markup = margin = 25%') + .2; T.wipe1 = T.wipe0 + .75;
  text('kid', 'markup = margin = 25%', 'FL', kid, T.wipe0 + .3); kid.forEach(s => s.wiped = true);
  const wipe = { t0: T.wipe0, t1: T.wipe1, w: 320, path: [[LX - 1000, 860], [LX, 870], [LX + 1000, 890], [LX + 1050, 970], [LX, 1040], [LX - 1000, 1050]] };
  t = T.wipe1 + .2;
  const m1 = add(centred('markup = 10 ÷ 40 = 25%', LX, 960, 108, t, { lspeed: 34, colors: { 14: 'orange', 15: 'orange' } }), 'FL', 'post'); text('m1', 'markup = 10 ÷ 40 = 25%', 'FL', m1); t = m1.end + .5;
  const m2 = add(centred('margin = 10 ÷ 50 = 20%', LX, 1220, 108, t, { lspeed: 34, colors: { 14: 'orange', 15: 'orange' } }), 'FL', 'post'); text('m2', 'margin = 10 ÷ 50 = 20%', 'FL', m2);
  T.left = m2.end; T.pan = T.left + needOf('markup = 10 ÷ 40 = 25% margin = 10 ÷ 50 = 20%') - 1.4;

  t = T.pan + .7;
  const r1 = add(centred('markup: ÷ cost', RX, 520, 124, t, { lspeed: 34, colors: { 10: 'orange', 11: 'orange', 12: 'orange', 13: 'orange' } }), 'FR'); text('r1', 'markup: ÷ cost', 'FR', r1); t = r1.end + .5;
  const r2 = add(centred('margin: ÷ selling price', RX, 800, 124, t, { lspeed: 34, colors: Object.fromEntries([...'selling price'].map((_, i) => [10 + i, 'orange'])) }), 'FR'); text('r2', 'margin: ÷ selling price', 'FR', r2); t = r2.end + .6;
  const r3 = add(centred('same $10, two different %', RX, 1150, 100, t, { lspeed: 34 }), 'FR'); text('r3', 'same $10, two different %', 'FR', r3);
  T.wide = r3.end + needOf('markup: ÷ cost margin: ÷ selling price same $10, two different %') - 2.0;
  const DUR = +(T.wide + 3.2).toFixed(2);
  const camAt = K.camera([
    { t0: 0, keys: [[0, LX, 600, .9], [T.kid, LX, 800, .8], [T.pan, LX, 820, .8]] },
    { t0: T.pan, keys: [[T.pan, LX, 820, .8], [T.pan + .55, RX, 820, .76], [T.wide, RX, 820, .76], [T.wide + 1.6, 3200, 900, .29], [DUR, 3200, 900, .285]] },
  ]);
  return K.finish({ DUR, camAt, wipe, wet: null });
}
