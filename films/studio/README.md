# Lesson films (studio)

Short lesson films with 3D objects, a voice, sound effects and captions. They are the standard for new work.
The older films get the same voice from [`films/narrate/`](../narrate/README.md). Only the rendered `<COURSE>/media/<name>.mp4`, `.jpg` and `.vtt` files are deployed; nothing here
runs in a student's browser.

| Film (`films/<name>.js`) | Course · lesson | The slip it fixes |
|---|---|---|
| `choose` | MDM4U · u1-4 Combinations | Counting a team as if order mattered |
| `given` | MDM4U · u2-6 Conditional probability | Reading P(positive given ill) as P(ill given positive) |
| `cylinder` | LMCA · m-6 Cylinders | Using the distance across as the radius |
| `pizza` | LMCA · n-1 Fractions | 1/4 looks bigger than 1/3 because 4 is more than 3 |
| `cone` | MPT · s-3 Volume | A cone looks like half its cylinder |
| `marbles` | MPT · d-4 Two events | Forgetting that the second draw has fewer marbles |
| `radian` | MHF4U · u3-1 Radians | A radian feels like an arbitrary unit |
| `halves` | MCR3U · u3-5 Infinite series | "Adding forever must grow forever" |
| `foldbox` | MCV4U · u4-6 Optimization | No feel for why the best value sits where V′ = 0 |
| `equilibrium` | SCH4U · u4-1 Equilibrium | "At equilibrium the reaction stops", "amounts are equal" |

## Rules for a film

1. **One slip, one worked example.** Name the mistake students make, let it happen on screen, then let the object show why it
   is wrong. 30 to 45 seconds, 6 to 8 spoken lines.
2. **The object is the explanation.** Use a thing students know (a can, a pizza, marbles), and make every number on screen
   something they can count or measure on it. Compute quantities in code: the cone's water level comes from its volume at each angle.
3. **The voice is the clock.** Each beat starts on the words that name it. Screen text is short and never repeats the whole sentence.
4. **Every sound has a cause** on screen: a click for a piece landing, a whoosh for a move, a soft low tone for the slip, one
   chime for the answer. No music, because it competes with the explanation.
5. **It works without sound.** Captions are on by default, and the pictures and labels carry the idea alone. The text
   description under the film covers everything it shows.
6. **It works without colour.** Label every group in words as well.
7. Keep the bottom 15% of the frame free of anything needed: captions sit there.
8. It never starts by itself. Up to about 1.5 MB at 1280×720.

## Make one

You need Node 22, ffmpeg, Chromium and a Python with `kokoro-onnx` and `soundfile` (`HYPERFRAMES_PYTHON` points to it).
Nothing here costs credits.

```sh
cd films/studio && pnpm install
npx hyperframes skills update media-use                       # once: fetches the sound effects
node build.mjs marbles --still 4,12,17,26                     # check stills, in work/marbles/.hyperframes/artifacts/snapshots/
node build.mjs marbles --install                              # render, compress, copy to MPT/media/
```

`npx hyperframes tts` downloads the voice on its first run. `tts.py` speaks many lines with it loaded once.

A render takes about 4 minutes on 4 cores. `HYPERFRAMES_RENDER_LOCK=off` lets two run side by side. `--reuse` compresses
the last render again.

A film is one file in `films/` that exports:

| Export | Meaning |
|---|---|
| `meta` | `title`, `course`, `tail` (seconds held at the end) |
| `script` | Spoken lines `{id, say, show, gap, wait}`. Write numbers as words in `say`; `show` is the caption with symbols |
| `beats(at, end)` | Named times. `at('line', 0.5)` is half way through that spoken line |
| `sounds(B)` | `[effect, time, volume]` |
| `build(K, B)` | Builds the scene from `kit.js` and returns `t => …`, which sets everything for time `t` |

In the lesson: `vid: {f: 'marbles', snd: 1, alt: '…', desc: '…'}`. `snd: 1` turns the sound and captions on in the player.

## Check before release

- Solve the example again from the script alone, and compare every number on screen, in the voice and in the description.
- Look at a still from every beat: nothing cut off, nothing overlapping, all labels readable at phone width.
- `ffmpeg -i out/<name>.mp4 -af ebur128=peak=true -f null -` reads about −16 LUFS with a peak under −1 dBFS.
- `node scripts/check-course-standard.mjs <ID>` and `node scripts/verify-course-ui.mjs <ID>` pass.

## Credits

Rendered with [HyperFrames](https://github.com/heygen-com/hyperframes) (Apache-2.0) and [three.js](https://threejs.org) (MIT).
Voice: Kokoro-82M (Apache-2.0), run on this machine. One male tutor, `am_michael`, speaks in every film and lesson. Sound effects: Pixabay, under the Pixabay Content License, which allows use
inside a film but not sharing the loose files, so they are not in this repository.
