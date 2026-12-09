// MPT · "Multiplying always makes it bigger?" A column of facts tempts a pupil to a rule; the board wipes it and
// continues the column to 6 × ½ = 3, then measures all three on a number line. Silent; the board carries the words.
import { makeFilm, needOf } from '../js/kit.js';

export function build() {
  const K = makeFilm(), { add, text, line, mline, centred, T } = K;
  const CAP = 120, X0 = 700;

  // ── the column: the pattern the viewer predicts (left panel)
  let t = .5;
  const rows = ['6 × 3 = 18', '6 × 2 = 12', '6 × 1 = 6'], ys = [470, 700, 930], R = [];
  rows.forEach((r, i) => { const s = add(mline(r, X0, ys[i], CAP, t, { lspeed: 34 }), 'FL'); text('row' + i, r, 'FL', s); R.push(s); t = s.end + .45; });
  T.col = t;

  // ── the pupil's rule, in the second hand, under the column
  t += .5;
  const k1 = add(mline('× always makes', X0 - 40, 1190, 96, t, { hand: 'child', lspeed: 30 }), 'FL');
  const k2 = add(mline('it bigger!', X0 + 60, 1380, 96, k1.end + .1, { hand: 'child', lspeed: 30 }), 'FL');
  T.claim = k2.end; T.wipe0 = T.claim + needOf('× always makes it bigger!') + .3; T.wipe1 = T.wipe0 + .8;
  text('kid1', '× always makes', 'FL', k1, T.wipe0 + .3); text('kid2', 'it bigger!', 'FL', k2, T.wipe0 + .3);
  [...k1, ...k2].forEach(s => s.wiped = true);
  const wipe = { t0: T.wipe0, t1: T.wipe1, w: 300, path: [[X0 - 180, 1130], [X0 + 600, 1140], [X0 + 1450, 1160], [X0 + 1500, 1260], [X0 + 800, 1380], [X0 - 180, 1420]] };

  // ── the column goes on, in the same place: 6 × ½ = 3, the half tracked in orange
  t = T.wipe1 + .25;
  const r4 = add(mline('6 × {1/2} = 3', X0, 1250, CAP, t, { lspeed: 34, colors: { 4: 'orange' } }), 'FL', 'post');
  text('row3', '6 × 1/2 = 3', 'FL', r4); t = r4.end + .4;
  const sm = add(mline('smaller!', X0 + 980, 1250, 84, t, { lspeed: 34 }), 'FL', 'post');
  text('smaller', 'smaller!', 'FL', sm); T.half = sm.end;
  T.pan = T.half + needOf('6 × 1/2 = 3 smaller!') - .2;

  // ── the number line on the right panel: 6 × 2, 6 × 1 and 6 × ½ measured from 0
  const NX = 3700, U = 190, NY = 1000, px = v => NX + v * U;
  t = T.pan + .9;
  add([line([[NX - 60, NY], [px(12) + 90, NY - 6]], { w: 9, color: 'white', taper: .05 }, t, .55)], 'FR'); t += .6;
  for (const v of [0, 3, 6, 12]) {
    add([line([[px(v), NY - 34], [px(v), NY + 34]], { w: 8, color: 'white' }, t, .07)], 'FR');
    const n = add(centred(String(v), px(v), NY + 150, 80, t + .08, { lspeed: 40 }), 'FR'); t = n.end + .06;
  }
  for (let v = 1; v < 12; v++) if (![3, 6].includes(v)) add([line([[px(v), NY - 16], [px(v), NY + 16]], { w: 6, color: 'white' }, t + v * .02, .05)], 'FR');
  t += .5;
  // three hops from 0, largest first; only the ½ hop is in the accent chalk
  const hop = (v, h, col, lab, labX, t0) => {
    const pts = []; for (let k = 0; k <= 20; k++) { const u = k / 20; pts.push([px(0) + (px(v) - px(0)) * u, NY - 40 - Math.sin(Math.PI * u) * h]); }
    const a = add([line(pts, { w: 9, color: col, smooth: false, taper: .05 }, t0, .7)], 'FR');
    const l = add(centred(lab, labX, NY + 300, 70, t0 + .75, { lspeed: 40, colors: col === 'orange' ? { 4: 'orange' } : null }), 'FR');
    text('hop' + v, lab.replace(/[{}]/g, ''), 'FR', l); return l.end;
  };
  t = hop(12, 560, 'white', '6 × 2', px(12), t) + .5;
  t = hop(6, 330, 'white', '6 × 1', px(6), t) + .5;
  t = hop(3, 150, 'orange', '6 × {1/2}', px(3), t);
  T.hops = t;

  // ── the rule, written under both boards; then the room
  T.rule = T.hops + 2.4;
  const ru = add(centred('× by less than 1 → smaller', px(6), 1560, 96, T.rule, { lspeed: 36 }), 'FR');
  text('rule', '× by less than 1 → smaller', 'FR', ru);
  T.wide = ru.end + needOf('× by less than 1 → smaller');
  const DUR = +(T.wide + 3.2).toFixed(2);

  const camAt = K.camera([
    { t0: 0, keys: [[0, 1320, 720, .92], [T.col, 1300, 830, .82], [T.claim, 1300, 900, .78], [T.pan, 1300, 900, .78]] },
    { t0: T.pan, keys: [[T.pan, 1300, 900, .78], [T.pan + 1.0, 4850, 1000, .72], [T.hops, 4850, 1000, .72], [T.rule - .2, 4850, 1000, .72], [T.rule + .8, 4850, 1090, .72], [T.wide, 4850, 1090, .72], [T.wide + 1.6, 3200, 900, .29], [DUR, 3200, 900, .285]] },
  ]);
  return K.finish({ DUR, camAt, wipe, wet: null, POSTER: T.wide - .3 });
}
