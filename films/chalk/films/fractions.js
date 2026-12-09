// LMCA · Which is bigger, 1/3 or 1/4? A pupil picks 1/4 "because 4 is bigger"; one wipe, then two equal bars cut
// into 3 and 4 parts show that more parts means smaller parts. Silent; the board carries the words.
import { makeFilm, needOf } from '../js/kit.js';

export function build() {
  const K = makeFilm(), { add, text, mline, centred, bar, T } = K;
  const LX = 1600, RX = 4800;
  let t = .4;
  const q = add(centred('{1/3}  or  {1/4} ?', LX, 520, 170, t, { lspeed: 30 }), 'FL'); text('q', '1/3 or 1/4 ?', 'FL', q); t = q.end + .5;
  const kid = add(centred('{1/4} - 4 is bigger!', LX, 900, 120, t, { hand: 'child', lspeed: 28 }), 'FL');
  T.kid = kid.end; T.wipe0 = kid.end + needOf('1/4 - 4 is bigger!') + .2; T.wipe1 = T.wipe0 + .75;
  text('kid', '1/4 - 4 is bigger!', 'FL', kid, T.wipe0 + .3); kid.forEach(s => s.wiped = true);
  const wipe = { t0: T.wipe0, t1: T.wipe1, w: 330, path: [[LX - 1000, 780], [LX, 790], [LX + 950, 800], [LX + 1000, 900], [LX, 980], [LX - 1000, 990]] };
  t = T.wipe1 + .2;
  const a = add(centred('{1/3}  is bigger', LX, 900, 120, t, { lspeed: 30, colors: { 0: 'orange' } }), 'FL', 'post'); text('a', '1/3 is bigger', 'FL', a); t = a.end + .4;
  const b = add(centred('more parts → smaller parts', LX, 1250, 96, t, { lspeed: 34 }), 'FL', 'post'); text('b', 'more parts → smaller parts', 'FL', b);
  T.left = b.end; T.pan = T.left + needOf('1/3 is bigger more parts → smaller parts') - 1.2;

  // the same whole, cut two ways (right panel); one part of each shaded, the third in the accent chalk
  const BX = 3800, BW = 2000, BH = 230;
  t = T.pan + .7;
  const b3 = add(bar(BX, 380, BW, BH, 3, [0], 'orange', t), 'FR'); t = b3.end + .1;
  const l3 = add(mline('{1/3}', BX + BW + 90, 380 + BH / 2 + 40, 110, t, { lspeed: 30, colors: { 0: 'orange' } }), 'FR'); text('l3', '1/3', 'FR', l3); t = l3.end + .4;
  const b4 = add(bar(BX, 820, BW, BH, 4, [0], 'white', t), 'FR'); t = b4.end + .1;
  const l4 = add(mline('{1/4}', BX + BW + 90, 820 + BH / 2 + 40, 110, t, { lspeed: 30 }), 'FR'); text('l4', '1/4', 'FR', l4); t = l4.end + .5;
  // a chalk guide line drops from the end of the third to show it reaches past the quarter
  const g = add([K.line([[BX + BW / 3, 380 + BH + 20], [BX + BW / 3, 820 + BH + 60]], { w: 7, color: 'orange', taper: .05 }, t, .35)], 'FR'); t += .5;
  const r = add(centred('same whole, so {1/3} > {1/4}', 4900, 1450, 100, t, { lspeed: 34, colors: { 15: 'orange' } }), 'FR'); text('r', 'same whole, so 1/3 > 1/4', 'FR', r);
  T.wide = r.end + needOf('same whole, so 1/3 > 1/4');
  const DUR = +(T.wide + 3.2).toFixed(2);
  const camAt = K.camera([
    { t0: 0, keys: [[0, LX, 760, .9], [T.wipe1, LX, 800, .86], [T.pan, LX, 860, .8]] },
    { t0: T.pan, keys: [[T.pan, LX, 860, .8], [T.pan + .55, 4900, 900, .74], [T.wide, 4900, 920, .74], [T.wide + 1.6, 3200, 900, .29], [DUR, 3200, 900, .285]] },
  ]);
  return K.finish({ DUR, camAt, wipe, wet: null });
}
