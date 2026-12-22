#!/bin/sh
# Som + render. Uso: sh render.sh <pasta do projeto> [segundos para prévia]
set -e
S="$(cd "$(dirname "$0")" && pwd)"; P="$(cd "$1" && pwd)"
python3 "$S/som.py" "$P"
node "$S/sfx.mjs" "$P/tmp/cues.json" "$P/tmp/sfx.wav"
ffmpeg -v error -y -i "$P/tmp/voz.wav" -i "$P/tmp/sfx.wav" -i "$P/tmp/musica.wav" -filter_complex "[0:a]highpass=f=80,afftdn=nr=10,acompressor=threshold=0.1:ratio=3:attack=10:release=120:makeup=2,asplit[v][key];[1:a]volume=0.35,aformat=channel_layouts=stereo,apad[s];[2:a]volume=0.16[m0];[m0][key]sidechaincompress=threshold=0.04:ratio=4:attack=15:release=300[m];[v][s][m]amix=inputs=3:duration=first:normalize=0" "$P/tmp/mix.wav"
sh "$S/master.sh" "$P/tmp/mix.wav" "$P/tmp/master.wav"
FRAMES=""; NOME=final
if [ -n "$2" ]; then FRAMES="--frames=0-$(( $2 * 30 - 1 ))"; NOME=previa; fi
(cd "$P" && npx remotion render src/index.jsx Main tmp/mudo.mp4 --public-dir=public --gl=angle --crf=18 --muted $FRAMES)
ffmpeg -v error -y -i "$P/tmp/mudo.mp4" -i "$P/tmp/master.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -shortest -movflags +faststart "$P/out/$NOME.mp4"
echo "$P/out/$NOME.mp4"
