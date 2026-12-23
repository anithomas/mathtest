# Lesson films (chalkboard)

Short chalkboard animations shown in course lessons. They render without sound; [`films/narrate/`](../narrate/README.md) then
adds the tutor's voice and captions. Only the finished `<COURSE>/media/<name>.mp4`, `.jpg` and `.vtt` files are deployed; nothing
here runs in a student's browser.

| Film (`films/<name>.js`) | Course · where | Deployed as |
|---|---|---|
| `ions` | SCH4U · lesson 2.12 Ions | `SCH4U/media/ions-chalk.mp4` |
| `multiply` | MPT · Study Hub → Number → Fractions | `MPT/media/multiply.mp4` |
| `fractions` | LMCA · Study Hub → Number → Fractions | `LMCA/media/fractions.mp4` |
| `percent` | LMCA · Study Hub → Number → Percents | `LMCA/media/percent.mp4` |
| `backwards` | LMCA · Study Hub → Algebra → Working backwards | `LMCA/media/backwards.mp4` |
| `mean` | LMCA · Study Hub → Data → Central tendency | `LMCA/media/mean.mp4` |
| `markup` | LMCA · Study Hub → Commercial → Markup vs margin | `LMCA/media/markup.mp4` |
| `workers` | LMCA · lesson n-7 Direct or inverse? | `LMCA/media/workers.mp4` |
| `qk` | SCH4U · lesson 4.8 Reaction quotient | `SCH4U/media/qk.mp4` |
| `logs` | MHF4U · lesson 4.4 Laws of logarithms | `MHF4U/media/logs.mp4` |
| `compress` | MCR3U · lesson 1.3 Transformations II | `MCR3U/media/compress.mp4` |
| `secant` | MCV4U · lesson 2.1 Rates of change | `MCV4U/media/secant.mp4` |
| `product` | MCV4U · lesson 2.5 The product rule | `MCV4U/media/product.mp4` |
| `area` | MPT · Study Hub → Spatial Sense → Area & perimeter | `MPT/media/area.mp4` |

## Render

`render.mjs` needs only Node 20+, Playwright's Chromium and ffmpeg:

```sh
node films/chalk/render.mjs compress --still 5,12          # preview stills in out/
node films/chalk/render.mjs compress --poster 25.5         # out/compress.mp4 + out/compress.jpg
```

The older `build.sh` also runs the library's reading-time check. It needs the Lemo-Opuscar library (github.com/lemomo-ai/lemo-opuscar) with its core tier installed
(`sh plugin/skills/lemo-opuscar/scripts/setup.sh deps`), Node 20+ and ffmpeg.

```sh
LIB=~/lemo-opuscar sh films/chalk/build.sh multiply        # out/multiply.mp4 (1280×720, silent) + out/multiply.jpg
LIB=~/lemo-opuscar sh films/chalk/build.sh ions 30.5       # second argument: poster time in seconds
```

Preview stills: `cd $LIB && node core/render/still.mjs <repo>/films/chalk 5 12 --q film=ions`.
Each film is data in `films/<name>.js` (strokes, times, camera); `js/kit.js` holds the maths-line writer
(×, ÷, →, ✓, stacked fractions `{1/2}`, raised charges `e^-`). Treatments: `TREATMENTS.md`. Credits: `CREDITS`.
`out/` is not committed.
