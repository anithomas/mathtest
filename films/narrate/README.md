# Tutor's voice for the older films

Adds a spoken explanation and captions to a film that was made without sound (the chalkboard films in `films/chalk/` and
the animations in `remotion/`). The voice is the one the studio films use (`films/studio/`), so every film on the site has
the same tutor.

`lines.js` holds what the tutor says, film by film: `[time in the silent film, words to say, caption if it differs]`. When a
line is longer than the picture's own pace, the picture waits for the tutor and then carries on.

```sh
cd films/narrate
node narrate.mjs qk --from ~/silent             # writes out/qk.mp4 and out/qk.vtt
node narrate.mjs all --from ~/silent --install  # and copies them to each course's media folder
```

`--from` is a folder of films **without** sound: render the film again from its source, or take the last silent copy from
git (commit `69efd29`). The script stops if a film already has sound. It needs ffmpeg, and Python with `kokoro-onnx` and
`soundfile` (`HYPERFRAMES_PYTHON` points to it). It costs nothing to run.

In the lesson: `vid: {f: 'qk', snd: 1, …}`. Films that have their own words along the bottom of the picture also take
`cap: 0`, which leaves the captions off until the student turns them on.

Before release: solve the example again from the lines alone, watch each film once, and check that the words match what is on
screen at that moment.
