// MDM4U · Combinations. 5 people, how many teams of 3? 5 × 4 × 3 = 60 counts each team 6 times, so 60 ÷ 6 = 10.
export const meta = { title: 'How many teams of three?', course: 'MDM4U', tail: 2.4 };

export const script = [
  { id: 'ask', say: 'Five players. How many different teams of three can you make?' },
  { id: 'wrong', say: 'Five choices, then four, then three. Five times four times three is sixty.', show: 'Five choices, then four, then three. 5 × 4 × 3 is 60.' },
  { id: 'swap', say: 'But look at these three players. Let them swap places.', gap: 3.9 },
  { id: 'same', say: 'Six different line-ups, and it is still the same team.' },
  { id: 'over', say: 'So sixty counted every team six times.', show: 'So 60 counted every team 6 times.' },
  { id: 'ten', say: 'Sixty divided by six is ten. There are ten teams.', show: '60 ÷ 6 is 10. There are 10 teams.', gap: .9 },
  { id: 'rule', say: 'If swapping people changes nothing, divide by the number of orders.' },
];

const PEOPLE = 'ABCDE', ORDERS = ['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA'];
export const TEAMS = []; for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) for (let c = b + 1; c < 5; c++) TEAMS.push([a, b, c]);

export const beats = (at, end) => {
  const swap = at('swap', 1) + .15;
  return { end, enter: i => .25 + i * .22, pick: [at('wrong', .02), at('wrong', .22), at('wrong', .38)], sixty: at('wrong', .86), wrong: at('wrong'),
    swap: at('swap'), order: i => (i ? swap + (i - 1) * .74 : at('swap', .75)), same: at('same'), ring: at('same', .55), over: at('over'), by6: at('over', .6),
    ten: at('ten'), eq10: at('ten', .3), team: i => at('ten', .42) + i * .17, rule: at('rule'), poster: at('rule', .5) };
};

export const sounds = B => [
  ...[0, 1, 2, 3, 4].map(i => ['pop', B.enter(i) + .3, .22 + .02 * i]),
  ...B.pick.map(t => ['click-soft', t + .5, .5]), ['error', B.sixty + .75, .16],
  ...[1, 2, 3, 4, 5].map(i => [i % 2 ? 'whoosh-short' : 'whoosh', B.order(i) - .05, .16]),
  ['chime', B.ring + .1, .22], ...TEAMS.map((_, i) => ['pop', B.team(i) + .2, .2]), ['sparkle', B.team(9) + .5, .18],
];

export function build(K, B) {
  const { ramp, mix, mix3 } = K, C = K.COLORS, col = [C.green, C.blue, C.coral, C.gold, C.plum];
  const people = [...PEOPLE].map((p, i) => K.piece(col[i], p)); K.scene.add(...people);
  const spots = [-1.5, 0, 1.5], pads = spots.map(x => { const d = K.disc(.62, C.white, .05); d.position.set(x, 0, 1.6); return d; });
  const ring = K.disc(2.45, C.mint, .04); ring.position.set(0, 0, 1.6);
  const teams = TEAMS.map((tm, i) => {
    const g = K.group(K.disc(1.02, C.white, .06)); g.position.set(((i % 5) - 2) * 2.45, 0, i < 5 ? -1.5 : 1.9);
    tm.forEach((p, k) => { const m = K.piece(col[p], PEOPLE[p]); m.scale.setScalar(.72); m.position.set((k - 1) * .6, .06, k === 1 ? .22 : -.08); g.add(m); }); return g;
  });
  K.scene.add(...pads, ring, ...teams);

  const row = i => [(i - 2) * 1.45, 0, -.4];
  const slot = (p, t) => { // x of player p while the three swap places
    let x = spots[ORDERS[0].indexOf(p)], hop = 0, z = 0;
    for (let i = 1; i < 6; i++) { const u = ramp(t, B.order(i) - .28, .5), to = spots[ORDERS[i].indexOf(p)]; if (u > 0 && u < 1 && to !== x) { hop = Math.sin(Math.PI * u); z = to > x ? .55 : -.55; } x = mix(x, to, u); }
    return [x, hop * .25, hop * z];
  };
  K.say('How many teams of 3?', { y: 12, t0: .3, t1: B.wrong - .1, size: 60, cls: 'head' });
  const eq = { y: 12, size: 64, t1: B.swap - .1 };
  K.say('5', { ...eq, x: 32, t0: B.pick[0] }); K.say('×', { ...eq, x: 37.5, t0: B.pick[1] }); K.say('4', { ...eq, x: 43, t0: B.pick[1] });
  K.say('×', { ...eq, x: 48.5, t0: B.pick[2] }); K.say('3', { ...eq, x: 54, t0: B.pick[2] }); K.say('= 60 ?', { ...eq, x: 65, t0: B.sixty, color: '#b93e27' });
  ORDERS.forEach((o, i) => K.say(o, { x: 22 + i * 11.2, y: 12, t0: B.order(i), t1: B.over - .1, size: 40, cls: 'card' }));
  K.say('6 orders, <b>1 team</b>', { y: 24.5, t0: B.ring, t1: B.over - .1, size: 44 });
  K.say('60 counts every team <em>6 times</em>', { y: 12, t0: B.over, t1: B.ten - .1, size: 52 });
  K.say(`60 ÷ 6 = <b>10 teams</b>`, { y: 12, t0: B.eq10, t1: B.rule - .1, size: 64 });
  K.say('Order doesn’t matter? <b>Divide by the orders.</b>', { y: 9, t0: B.rule, size: 44, cls: 'head' });
  K.say(`${K.frac('5 × 4 × 3', '3 × 2 × 1')} = ${K.frac('60', '6')} = <b>10</b>`, { y: 21.5, t0: B.rule + .5, size: 38 });

  const cam = K.cameraPath([[0, [0, 3.2, 11.5], [0, 1.15, 0]], [B.wrong, [1.2, 4.0, 13.2], [1.2, 1.3, .8], 1.4], [B.swap, [0, 3.4, 10.8], [0, 1.45, 1.4], 1.4], [B.ten, [0, 10.6, 16.8], [0, .95, .1], 1.8]]);
  K.light([0, 0, .6], 8);
  return t => {
    const gone = ramp(t, B.ten + .1, .5, 'in');
    people.forEach((m, i) => {
      const drop = ramp(t, B.enter(i), .45, 'back'), inTeam = i < 3 ? ramp(t, B.pick[i], .6) : 0, aside = i > 2 ? ramp(t, B.wrong, .9) : 0;
      let pos = mix3(row(i), [spots[i] ?? 0, .05, 1.6], inTeam); if (inTeam > 0 && inTeam < 1) pos[1] += Math.sin(Math.PI * inTeam) * .7;
      if (i < 3 && t > B.order(1) - .3) { const [x, y, z] = slot(PEOPLE[i], t); pos = [x, .05 + y, 1.6 + z]; }
      m.position.set(mix(pos[0], i === 3 ? 3.55 : 4.75, aside), pos[1] + (1 - Math.min(1, drop)) * 3, mix(pos[2], .5, aside));
      m.scale.setScalar(Math.max(.001, Math.min(1.1, drop) * (1 - gone) * (i > 2 ? 1 - ramp(t, B.swap - .1, .5, 'in') : 1))); m.visible = drop > .01 && gone < .99;
    });
    pads.forEach((d, i) => { d.scale.setScalar(Math.max(.001, ramp(t, B.wrong - .3 + i * .1, .4, 'back') * (1 - gone))); d.visible = gone < .99 && t > B.wrong - .3; });
    const r = ramp(t, B.ring, .5, 'back') * (1 - gone); ring.scale.set(Math.max(.001, r), 1, Math.max(.001, r * .62)); ring.position.y = -.015; ring.visible = r > .01;
    teams.forEach((g, i) => { const u = ramp(t, B.team(i), .45, 'back'); g.scale.setScalar(Math.max(.001, u)); g.visible = u > .01; });
    cam(t);
  };
}
