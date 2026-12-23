// SCH4U · Dynamic equilibrium. A ⇌ B with K = 3: 40 particles settle at 10 A and 30 B while both reactions carry on
// at the same rate (kf = 0.3, kr = 0.1 per second, so 3 changes a second each way).
export const meta = { title: 'Has the reaction stopped?', course: 'SCH4U', tail: 2.4 };

export const script = [
  { id: 'ask', say: 'In this tank, a red particle can turn blue. And a blue one can turn back to red.' },
  { id: 'start', say: 'We start with forty red. At first, almost every change goes one way: red to blue.', show: 'We start with 40 red. At first, almost every change goes one way: red to blue.' },
  { id: 'back', say: 'As blue builds up, more and more of it turns back.', gap: 1.2 },
  { id: 'hold', say: 'Now the numbers hold still. Ten red, thirty blue. So has the reaction stopped?', show: 'Now the numbers hold still. 10 red, 30 blue. So has the reaction stopped?', gap: .8 },
  { id: 'look', say: 'Watch the gold rings. Particles are still changing, both ways, at the same rate.', gap: 1.6 },
  { id: 'rule', say: 'Equal rates, not equal amounts. That is dynamic equilibrium.', gap: .5 },
  { id: 'k', say: 'And blue over red, thirty over ten, is the constant K. It is three.', show: 'And blue over red, 30 over 10, is the constant K. It is 3.' },
];

export const beats = (at, end) => ({ end, ask: at('ask'), go: at('start', .3), count: at('start'), back: at('back'), hold: at('hold'), n: at('hold', .42), stop: at('hold', .72), look: at('look'), rates: at('look', .6), rule: at('rule'), notEq: at('rule', .35), dyn: at('rule', .6), k: at('k'), k3: at('k', .8), poster: at('rule', .98) });

export const sounds = B => [['pop', .4, .24], ['pop', B.count + .1, .24], ['whoosh-short', B.go, .14], ['click-soft', B.back + .1, .35], ['pop', B.n, .24], ['error', B.stop + .3, .1], ['ping', B.look + .3, .1], ['pop', B.rates, .22], ['chime', B.dyn, .24], ['pop', B.k3, .24]];

// every change, worked out once: [time, particle, 1 = red to blue, 0 = blue to red]
export function history(B) {
  const N = 40, state = new Array(N).fill(0), last = new Array(N).fill(-9), log = [], counts = [[0, N]];
  const settle = B.hold - .2, scale = 9 / Math.max(1, settle - B.go); let f = 0, r = 0, k = 0;
  const pick = (s, t) => { let best = -1; for (let i = 0; i < N; i++) { const j = (i * 17 + k * 7) % N; if (state[j] === s && (best < 0 || last[j] < last[best])) best = j; } k++; return best; };
  const flip = (s, t) => { const i = pick(s, t); state[i] = 1 - s; last[i] = t; log.push([t, i, 1 - s]); counts.push([t, state.filter(x => !x).length]); };
  for (let t = B.go, dt = .02; t < settle; t += dt) { const A = state.filter(x => !x).length; f += .3 * A * dt * scale; r += .1 * (N - A) * dt * scale; while (f >= 1 && A > 0) { flip(0, t); f--; } while (r >= 1) { flip(1, t); r--; } }
  while (state.filter(x => !x).length > 10) flip(0, settle); while (state.filter(x => !x).length < 10) flip(1, settle);
  for (let t = settle + 1 / 3; t < B.end; t += 1 / 3) { const a = pick(0, t), b = pick(1, t); state[a] = 1; state[b] = 0; last[a] = last[b] = t; log.push([t, a, 1], [t, b, 0]); } // one each way, three times a second
  return { log, counts, settle };
}

export function build(K, B) {
  const { THREE, ramp, mix, clamp, rand } = K, C = K.COLORS, N = 40, W = 5.2, H = 3, D = 2.2, X0 = -1.7;
  const { log, counts } = history(B), mine = Array.from({ length: N }, (_, i) => log.filter(e => e[1] === i));
  const tank = K.group(), sides = K.mesh(new THREE.BoxGeometry(W + .5, H + .5, D + .5), K.glass('#cfe3f2', .16), { cast: false, receive: false }); sides.position.y = H / 2 + .25;
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(sides.geometry), new THREE.LineBasicMaterial({ color: '#6f93ad' })); edge.position.copy(sides.position); const foot = K.rounded(W + .8, D + .8, .08, .15, C.navy); tank.add(sides, edge, foot); tank.position.x = X0; K.scene.add(tank);
  const red = new THREE.Color('#dd4a30'), blue = new THREE.Color('#2563c9'), geo = new THREE.SphereGeometry(.2, 28, 20), balls = Array.from({ length: N }, () => { const m = K.mesh(geo, K.mat('#fff', { roughness: .2, clearcoat: .8 })); K.scene.add(m); return m; });
  const rings = Array.from({ length: N }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(.3, .035, 10, 40), new THREE.MeshBasicMaterial({ color: '#f0a81c', transparent: true })); K.scene.add(m); return m; });
  const tri = u => { u = ((u % 2) + 2) % 2; return u < 1 ? u : 2 - u; }, spd = [.21, .29, .33];
  const pos = (i, t) => [W, H, D].map((s, k) => (tri(rand(i * 3 + k) * 2 + t * spd[k] * (.6 + .8 * rand(i * 7 + k + 50)) * (rand(i + k * 9) > .5 ? 1 : -1)) - (k === 1 ? 0 : .5)) * (s - .1));
  const reds = t => { let n = N; for (const [s, v] of counts) { if (s > t) break; n = v; } return n; };

  // live bars: how many of each
  const row = (label, color, y) => K.say(`<div style="display:flex;align-items:center;gap:14px"><span style="width:86px;text-align:right;color:${color}">${label}</span><span class="b" style="height:44px;border-radius:6px;background:${color};display:block"></span><span class="n"></span></div>`, { x: 65, y, at: 'l', t0: B.count, size: 38 });
  const bars = [[row('red', '#c23c24', 33), 0], [row('blue', '#1e55b0', 45), 1]].map(([w, s]) => ({ b: w.el.querySelector('.b'), n: w.el.querySelector('.n'), s }));
  K.say('red ⇌ blue', { y: 10, t0: B.ask + .2, t1: B.n - .1, size: 54, cls: 'head' });
  K.say('Has it stopped?', { y: 10, t0: B.stop, t1: B.look - .1, size: 54, cls: 'head', color: '#b93e27' }); K.say('No. Look at the <span style="color:#8a5a00">gold rings</span>', { y: 10, t0: B.look, t1: B.rule - .1, size: 50, cls: 'head' });
  K.say('red → blue: 3 a second', { x: 80.5, y: 61, t0: B.rates, size: 30 }); K.say('blue → red: 3 a second', { x: 80.5, y: 68.5, t0: B.rates + .5, size: 30 });
  K.say('Equal <b>rates</b>, not equal amounts', { y: 10, t0: B.rule, t1: B.k - .1, size: 50, cls: 'head' });
  K.say(`K = ${K.frac('[blue]', '[red]')} = ${K.frac(30, 10)} = <b>3</b>`, { y: 11, t0: B.k + .1, size: 44 });
  const cam = K.cameraPath([[0, [-1.6, 3.3, 10.6], [-1.6, 1.65, 0]], [B.count - .3, [0, 3.4, 11.4], [0, 1.6, 0], 1.3], [B.look, [-.1, 3.2, 11.0], [-.05, 1.55, 0], 1.6], [B.k - .2, [0, 3.5, 12], [0, 1.85, 0], 1]]);
  K.light([X0, 1, 0], 5);
  return t => {
    tank.scale.setScalar(Math.max(.001, ramp(t, .1, .5, 'back')));
    const show = ramp(t, B.look, .5);
    balls.forEach((m, i) => {
      const p = pos(i, t); let state = 0, when = -9; for (const [s, , v] of mine[i]) { if (s > t) break; state = v; when = s; }
      const u = clamp((t - when) / .3), pulse = when > 0 ? Math.sin(Math.PI * clamp((t - when) / .4)) : 0, c = state ? u : 1 - (when > 0 ? u : 1);
      m.material.color.copy(red).lerp(blue, c); m.position.set(X0 + p[0], .32 + p[1], p[2]); m.scale.setScalar(Math.max(.001, ramp(t, .35 + i * .012, .4, 'back') * (1 + .3 * pulse)));
      const a = show * (when > 0 ? 1 - clamp((t - when) / .9) : 0), g = rings[i]; g.visible = a > .02; g.position.copy(m.position); g.lookAt(K.camera.position); g.scale.setScalar(1 + .5 * (1 - a)); g.material.opacity = a;
    });
    const A = reds(t); for (const { b, n, s } of bars) { const v = s ? N - A : A; b.style.width = v * 6.6 + 'px'; n.textContent = v; }
    cam(t);
  };
}
