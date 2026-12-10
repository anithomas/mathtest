#!/bin/sh
# Render one lesson film:  LIB=<lemo-opuscar library> sh build.sh <film> [poster-time]
#   → out/<film>.mp4 (1280×720, 30 fps, silent, small for the portal) and out/<film>.jpg (poster)
# Needs the Lemo-Opuscar library's core tier (sh plugin/skills/lemo-opuscar/scripts/setup.sh deps) and ffmpeg.
set -e
FILM=${1:?film name, e.g. multiply}
HERE=$(cd "$(dirname "$0")" && pwd)
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
mkdir -p "$HERE/out"
cd "$LIB"
node core/render/readcheck.mjs "$HERE" --q "film=$FILM" --step 0.1 > "$HERE/out/$FILM-readcheck.txt" && echo "readcheck ok" || { tail -20 "$HERE/out/$FILM-readcheck.txt"; exit 1; }
node core/render/video.mjs "$HERE" --q "film=$FILM" --fps 30 --workers ${WORKERS:-4} --out "$HERE/out/$FILM-master.mp4"
# portal copy: 720p, light grain-free encode, no audio, fast start
ffmpeg -y -loglevel error -i "$HERE/out/$FILM-master.mp4" -vf "scale=1280:720:flags=lanczos,hqdn3d=3:3:6:6" -an -c:v libx264 -preset slow -crf ${CRF:-35} -tune stillimage -pix_fmt yuv420p -movflags +faststart "$HERE/out/$FILM.mp4"
ffmpeg -y -loglevel error -sseof -2.5 -i "$HERE/out/$FILM-master.mp4" -frames:v 1 -vf "scale=1280:720:flags=lanczos" -q:v 5 "$HERE/out/$FILM.jpg"
[ -n "$2" ] && ffmpeg -y -loglevel error -ss "$2" -i "$HERE/out/$FILM-master.mp4" -frames:v 1 -vf "scale=1280:720:flags=lanczos" -q:v 5 "$HERE/out/$FILM.jpg"
ls -la "$HERE/out/$FILM.mp4" "$HERE/out/$FILM.jpg"
