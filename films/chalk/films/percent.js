// LMCA · Up 50%, then down 50%: back where you started? A pupil says yes; one wipe, and the board shows the second
// 50% is taken of a bigger amount, so the price ends at $75. Silent; the board carries the words.
import { makeFilm, needOf } from '../js/kit.js';

export function build() {
  const K = makeFilm(), { add, text, mline, centred, T } = K;
  const LX = 1600, X0 = 760, CAP = 130;
  let t = .4;
  const r1 = add(mline('$100', X0, 430, CAP, t, { lspeed: 30 }), 'FL'); text('r1', '$100', 'FL', r1); t = r1.end + .4;
  const r2 = add(mline('+ 50%  →  $150', X0, 690, CAP, t, { lspeed: 32 }), 'FL'); text('r2', '+ 50% → $150', 'FL', r2); t = r2.end + .4;
  const r3 = add(mline('- 50%  →', X0, 950, CAP, t, { lspeed: 32 }), 'FL'); t = r3.end + .3;
  const kid = add(mline('$100 !', r3.x + 60, 950, CAP, t, { hand: 'child', lspeed: 26 }), 'FL');
  text('r3', '- 50% → $100 !', 'FL', [...r3, ...kid], 1e9);
  const kid2 = add(centred('back to the start', LX, 1220, 96, kid.end + .1, { hand: 'child', lspeed: 28 }), 'FL');
  T.kid = kid2.end; T.wipe0 = T.kid + needOf('$100 ! back to the start') + .2; T.wipe1 = T.wipe0 + .75;
  text('kid2', 'back to the start', 'FL', kid2, T.wipe0 + .3); [...kid, ...kid2].forEach(s => s.wiped = true);
  const kx = r3.x + 40;
  const wipe = { t0: T.wipe0, t1: T.wipe1, w: 300, path: [[kx, 860], [kx + 500, 870], [kx + 820, 900], [LX + 750, 1130], [LX, 1200], [LX - 800, 1240]] };
  t = T.wipe1 + .2;
  const ans = add(mline('$75', r3.x + 60, 950, CAP, t, { lspeed: 30, colors: { 0: 'orange', 1: 'orange', 2: 'orange' } }), 'FL', 'post'); text('ans', '$75', 'FL', ans); t = ans.end + .5;
  T.left = ans.end; T.pan = T.left + 2.0;

  // why: the same 50% of two different amounts (right panel)
  const RX = 4800; t = T.pan + .7;
  const w1 = add(centred('50% of $100 = $50', RX, 500, 120, t, { lspeed: 34 }), 'FR'); text('w1', '50% of $100 = $50', 'FR', w1); t = w1.end + .5;
  const w2 = add(centred('50% of $150 = $75', RX, 780, 120, t, { lspeed: 34, colors: { 14: 'orange', 15: 'orange', 16: 'orange' } }), 'FR'); text('w2', '50% of $150 = $75', 'FR', w2); t = w2.end + .7;
  const w3 = add(centred('the % is of a new amount', RX, 1150, 104, t, { lspeed: 34 }), 'FR'); text('w3', 'the % is of a new amount', 'FR', w3);
  T.wide = w3.end + needOf('50% of $150 = $75 the % is of a new amount') - .6;
  const DUR = +(T.wide + 3.2).toFixed(2);
  const camAt = K.camera([
    { t0: 0, keys: [[0, LX, 700, .9], [T.kid, LX, 820, .82], [T.pan, LX, 830, .82]] },
    { t0: T.pan, keys: [[T.pan, LX, 830, .82], [T.pan + .55, RX, 820, .76], [T.wide, RX, 820, .76], [T.wide + 1.6, 3200, 900, .29], [DUR, 3200, 900, .285]] },
  ]);
  return K.finish({ DUR, camAt, wipe, wet: null });
}
