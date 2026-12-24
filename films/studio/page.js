// Runs in the film page: builds the film, then draws the frame for whatever time the renderer asks for.
import { createKit } from './kit.js';
import * as film from 'FILM';

const B = film.beats(window.CUES.at, window.CUES.end);
const hf = window.__hf = window.__hf || {}; hf.buildReady = hf.buildReady || {};
let render = null, last = 0;
const show = t => { last = t; if (render) render(t); };
window.addEventListener('hf-seek', e => show(e.detail.time));
hf.buildReady.film = (async () => {
  await Promise.all(['700 40px Inter', '400 40px Inter', '700 40px Merriweather'].map(f => document.fonts.load(f)));
  const K = createKit(document.getElementById('root'), 1280, 720), step = film.build(K, B);
  render = t => { step(t); K.draw(t); };
  show(last);
})();
