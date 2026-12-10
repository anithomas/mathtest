// SCH4U · How sodium and chlorine become ions. A pupil reads Na⁺ as "gained a +"; one wipe, and the same spot says
// sodium lost one electron. The electron (the only orange chalk) travels across the seam to chlorine; both
// counts are written out, and the two ions attract. Silent; the board carries the words.
import { makeFilm, needOf } from '../js/kit.js';

export function build() {
  const K = makeFilm(), { add, text, line, mline, centred, T } = K;
  const LX = 1600, RX = 4800, CAP = 150;
  const E = { 9: 'orange', 11: 'orange' };                 // "lost one e^-" / "gained one e^-": the electron, in accent chalk
  const EG = { 11: 'orange', 13: 'orange' };

  // ── sodium: the claim, the pupil's reading, the wipe, the truth in the same place
  let t = .4;
  const na = add(centred('Na → Na^+', LX, 430, CAP, t, { lspeed: 30 }), 'FL'); text('na', 'Na → Na+', 'FL', na); t = na.end + .5;
  const kid = add(centred('gained a + ?', LX, 720, 110, t, { hand: 'child', lspeed: 28 }), 'FL'); T.kid = kid.end;
  T.wipe0 = kid.end + needOf('gained a + ?') + .2; T.wipe1 = T.wipe0 + .75;
  text('kid', 'gained a + ?', 'FL', kid, T.wipe0 + .3); kid.forEach(s => s.wiped = true);
  const wipe = { t0: T.wipe0, t1: T.wipe1, w: 280, path: [[LX - 900, 640], [LX - 200, 650], [LX + 700, 660], [LX + 860, 720], [LX + 200, 780], [LX - 900, 790]] };
  t = T.wipe1 + .2;
  const lost = add(centred('lost one e^-', LX, 720, 110, t, { lspeed: 30, colors: E }), 'FL', 'post'); text('lost', 'lost one e-', 'FL', lost); t = lost.end + .5;
  const c1 = add(centred('Na:  11 p^+_   11 e^-', LX, 1030, 100, t, { lspeed: 34 }), 'FL', 'post'); text('c1', 'Na: 11 p+ 11 e-', 'FL', c1); t = c1.end + .3;
  const c2 = add(centred('Na^+_:  11 p^+_   10 e^-', LX, 1240, 100, t, { lspeed: 34 }), 'FL', 'post'); text('c2', 'Na+: 11 p+ 10 e-', 'FL', c2);
  T.na = c2.end; T.go = T.na + needOf('Na+: 11 p+ 10 e-') + .3;

  // ── the electron leaves: one orange line over the seam to chlorine (the board's only travelling line)
  // chlorine's half-equation is written around a gap: Cl + _ → Cl⁻; the electron arrives in the gap
  const TOP = 'Cl + e^- → Cl^-', tw = K.width(TOP, CAP), tx0 = RX - tw / 2, pre = 'Cl + ';
  const cl1 = add(mline(pre, tx0, 430, CAP, T.go - .6, { lspeed: 30 }), 'FR');
  t = Math.max(cl1.end + .2, T.go + .4);
  const box = ss => ss.reduce((b, s) => s.pts.reduce((c, [x, y]) => [Math.min(c[0], x), Math.min(c[1], y), Math.max(c[2], x), Math.max(c[3], y)], b), [1e9, 1e9, -1e9, -1e9]);
  const eL = box(lost.filter(s => s.color === 'orange'));
  const slot = cl1.x + CAP * .32;
  const from = [eL[2] + 30, (eL[1] + eL[3]) / 2], to = [slot, 430 - CAP * 1.15];
  // a cubic that leaves up and to the right and comes straight down into the gap, clear of every formula
  const c1p = [from[0] + 300, from[1] - 560], c2p = [to[0] - 40, to[1] - 520], P = [];
  for (let k = 0; k <= 40; k++) { const u = k / 40, v = 1 - u; P.push([0, 1].map(j => v * v * v * from[j] + 3 * v * v * u * c1p[j] + 3 * v * u * u * c2p[j] + u * u * u * to[j])); }
  const arc = line(P, { w: 10, color: 'orange', taper: .05 }, t, 1.6); arc.ease = u => u;
  const hd = 46, a = Math.atan2(P[40][1] - P[37][1], P[40][0] - P[37][0]);
  const head = line([[to[0] - Math.cos(a - .5) * hd, to[1] - Math.sin(a - .5) * hd], to, [to[0] - Math.cos(a + .5) * hd, to[1] - Math.sin(a + .5) * hd]], { w: 10, color: 'orange', taper: .1 }, t + 1.6, .14);
  add([arc, head], 'WORLD'); T.arc = t + 1.75;
  const cl2 = add(mline('e^- → Cl^-', cl1.x, 430, CAP, T.arc + .1, { lspeed: 30, colors: { 0: 'orange', 2: 'orange' } }), 'FR');
  text('cl', 'Cl + e- → Cl-', 'FR', [...cl1, ...cl2]);
  T.arc = cl2.end;

  // ── chlorine: gained it, and the counts
  t = T.arc + .2;
  const gain = add(centred('gained one e^-', RX, 720, 110, t, { lspeed: 30, colors: EG }), 'FR'); text('gain', 'gained one e-', 'FR', gain); t = gain.end + .5;
  const c3 = add(centred('Cl:  17 p^+_   17 e^-', RX, 1030, 100, t, { lspeed: 34 }), 'FR'); text('c3', 'Cl: 17 p+ 17 e-', 'FR', c3); t = c3.end + .3;
  const c4 = add(centred('Cl^-_:  17 p^+_   18 e^-', RX, 1240, 100, t, { lspeed: 34 }), 'FR'); text('c4', 'Cl-: 17 p+ 18 e-', 'FR', c4);
  T.cl = c4.end; T.out = T.cl + needOf('Cl-: 17 p+ 18 e-');

  // ── both boards: opposite charges attract
  t = T.out + .9;
  const b1 = add(centred('+ and - attract', LX, 1530, 120, t, { lspeed: 30 }), 'FL', 'post'); text('b1', '+ and - attract', 'FL', b1); t = b1.end + .3;
  const b2 = add(centred('Na^+_ Cl^- → NaCl', RX, 1530, 120, t, { lspeed: 30 }), 'FR'); text('b2', 'Na+ Cl- → NaCl', 'FR', b2);
  T.wide = b2.end + needOf('+ and - attract Na+ Cl- NaCl') - .4;
  const DUR = +(T.wide + 3.4).toFixed(2);

  const camAt = K.camera([
    { t0: 0, keys: [[0, LX, 600, .95], [T.kid, LX, 620, .92], [T.wipe1 + .6, LX, 640, .92], [T.wipe1 + 1.6, LX, 830, .78], [T.go, LX, 840, .78]] },
    { t0: T.go, keys: [[T.go, LX, 840, .78], [T.go + 1.0, 3200, 760, .44], [T.arc + .1, 3200, 760, .44], [T.arc + .9, RX, 840, .78], [T.out, RX, 840, .78]] },
    { t0: T.out, keys: [[T.out, RX, 840, .78], [T.out + .9, 3200, 1000, .36], [T.wide, 3200, 1000, .36], [T.wide + 1.6, 3200, 900, .29], [DUR, 3200, 900, .285]] },
  ]);
  return K.finish({ DUR, camAt, wipe, wet: null });
}
