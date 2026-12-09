// LMCA · Working backwards. "A number is doubled, then 5 is added: 23." A pupil undoes the steps in the order they
// were done; one wipe, and the board undoes the last step first, finds 9 and checks it. Silent.
import { makeFilm, needOf } from '../js/kit.js';

export function build() {
  const K = makeFilm(), { add, text, mline, centred, T } = K;
  const LX = 1600, RX = 4800;
  let t = .4;
  const q = add(centred('? → × 2 → + 5 → 23', LX, 470, 118, t, { lspeed: 30, colors: { 0: 'orange' } }), 'FL'); text('q', '? → ×2 → +5 → 23', 'FL', q); t = q.end + .6;
  const kid = add(centred('23 ÷ 2 - 5 ?', LX, 820, 120, t, { hand: 'child', lspeed: 26 }), 'FL');
  T.kid = kid.end; T.wipe0 = kid.end + needOf('23 ÷ 2 - 5 ?') + .2; T.wipe1 = T.wipe0 + .7;
  text('kid', '23 ÷ 2 - 5 ?', 'FL', kid, T.wipe0 + .3); kid.forEach(s => s.wiped = true);
  const wipe = { t0: T.wipe0, t1: T.wipe1, w: 320, path: [[LX - 800, 720], [LX, 730], [LX + 800, 750], [LX + 850, 830], [LX, 900], [LX - 800, 910]] };
  t = T.wipe1 + .2;
  const u = add(centred('undo the last step first', LX, 820, 110, t, { lspeed: 34 }), 'FL', 'post'); text('u', 'undo the last step first', 'FL', u); t = u.end + .4;
  const u2 = add(centred('- 5, then ÷ 2', LX, 1100, 110, t, { lspeed: 34 }), 'FL', 'post'); text('u2', '- 5, then ÷ 2', 'FL', u2);
  T.left = u2.end; T.pan = T.left + needOf('undo the last step first - 5, then ÷ 2') - .9;

  t = T.pan + .7;
  const s1 = add(centred('23 - 5 = 18', RX, 430, 124, t, { lspeed: 34 }), 'FR'); text('s1', '23 - 5 = 18', 'FR', s1); t = s1.end + .4;
  const s2 = add(centred('18 ÷ 2 = 9', RX, 680, 124, t, { lspeed: 34, colors: { 9: 'orange' } }), 'FR'); text('s2', '18 ÷ 2 = 9', 'FR', s2); t = s2.end + .6;
  const ck = add(centred('check: 9 × 2 + 5 = 23 ✓', RX, 1000, 104, t, { lspeed: 34, colors: { 7: 'orange' } }), 'FR'); text('ck', 'check: 9 × 2 + 5 = 23', 'FR', ck);
  T.wide = ck.end + needOf('23 - 5 = 18 18 ÷ 2 = 9 check: 9 × 2 + 5 = 23') - 1.4;
  const DUR = +(T.wide + 3.2).toFixed(2);
  const camAt = K.camera([
    { t0: 0, keys: [[0, LX, 650, .9], [T.wipe1, LX, 760, .84], [T.pan, LX, 780, .84]] },
    { t0: T.pan, keys: [[T.pan, LX, 780, .84], [T.pan + .55, RX, 720, .8], [T.wide, RX, 720, .8], [T.wide + 1.6, 3200, 900, .29], [DUR, 3200, 900, .285]] },
  ]);
  return K.finish({ DUR, camAt, wipe, wet: null });
}
