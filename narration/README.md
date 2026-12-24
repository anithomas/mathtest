# The tutor's voice in lessons

Every lesson and worked example can be listened to: the student presses **Listen to the tutor**, and the line being read is
highlighted. In a worked example each step appears as the tutor reaches it. It never starts by itself.

| File | What it does |
|---|---|
| `lessons.mjs` | Reads the lessons and worked examples out of a course's own page or `course.js` |
| `speak.mjs` | Turns maths and chemistry notation into words: `{2|3}` → "two thirds", `x^{2}` → "x squared". Stops on a symbol it doesn't know |
| `build.mjs` | Records what is new or changed into `<COURSE>/media/voice/` (one `.m4a` per lesson, timings in `cues.json`) |
| `/narrate.js` | The button and the highlighting, loaded by each course page |

```sh
node narration/build.mjs --text LMCA     # read what the tutor will say; always do this before recording
node narration/build.mjs LMCA            # record new and changed lessons only
node narration/build.mjs --check         # fails if a lesson was edited after it was recorded
```

**After editing a lesson or worked example, record that course again** and commit the changed `.m4a` files with
`cues.json`. Recording needs ffmpeg, and Python with `kokoro-onnx` and `soundfile` (`HYPERFRAMES_PYTHON` points to it). It
costs nothing to run. The voice is Kokoro's `am_michael`, the same tutor as in the films.

If a line sounds wrong, fix the rule in `speak.mjs`, not the lesson, and read the `--text` output of the other courses too:
the rules are shared.

A word the voice says badly goes in the `SOUND` table there, with its sound in the International Phonetic Alphabet. In
`--text` output such a word looks like `amine⟨ɐmˈiːn⟩`, and the letter A as a variable is spelled `eigh`, because the
voice reads a bare "a" as in "a dog". For a new subject, check its technical words before recording: names, formulas and
abbreviations are where the voice goes wrong.
