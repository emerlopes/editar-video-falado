#!/bin/sh
# Cria o projeto, corta, transcreve e recorta a pessoa. Uso: sh preparar.sh <video> <pasta do projeto>
set -e
S="$(cd "$(dirname "$0")" && pwd)"; V="$1"; P="$2"
[ -f "$V" ] && [ -n "$P" ] || { echo "uso: preparar.sh <video> <pasta>"; exit 1; }
mkdir -p "$P/tmp/q" "$P/tmp/a" "$P/out"
cp -Rn "$S/../modelo/." "$P/" || true
python3 "$S/cortar.py" "$V" "$P"
swiftc -O -parse-as-library "$S/transcrever.swift" -o "$P/tmp/transcrever"
"$P/tmp/transcrever" "$P/tmp/voz.wav" | tee "$P/tmp/palavras.txt"
swiftc -O "$S/matte.swift" -o "$P/tmp/matte"
ffmpeg -v error -y -i "$P/tmp/cortado.mp4" -vf scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920 "$P/tmp/q/%05d.png"
"$P/tmp/matte" "$P/tmp/q" "$P/tmp/a"
ffmpeg -v error -y -framerate 30 -i "$P/tmp/a/%05d.png" -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 20 -g 15 -row-mt 1 -cpu-used 4 "$P/public/pessoa.webm"
rm -rf "$P/tmp/q" "$P/tmp/a"
[ -d "$P/node_modules" ] || (cd "$P" && npm install)
echo "pronto: edite $P/video.json"
