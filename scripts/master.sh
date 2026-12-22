#!/bin/sh
# Master de áudio: limitador nos transientes e loudnorm em duas passadas (-14 LUFS, -1,5 dBTP).
# Uso: sh tools/motion/master.sh <mix.wav> <master.wav>
# Adaptado de clitag-motion-studio/scripts/master.sh.
set -e
IN="$1"; OUT="$2"
[ -f "$IN" ] && [ -n "$OUT" ] || { echo "uso: master.sh <mix.wav> <master.wav>"; exit 1; }
PRE="${OUT%.wav}.pre.wav"
ffmpeg -hide_banner -y -i "$IN" -af "volume=-5dB,alimiter=limit=0.5:attack=1:release=40:level=disabled" -c:a pcm_f32le "$PRE" 2>/dev/null
M=$(ffmpeg -hide_banner -i "$PRE" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
get() { echo "$M" | sed -n "s/.*\"$1\" : \"\([^\"]*\)\".*/\1/p"; }
ffmpeg -hide_banner -y -i "$PRE" -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(get input_i):measured_TP=$(get input_tp):measured_LRA=$(get input_lra):measured_thresh=$(get input_thresh):offset=$(get target_offset):linear=true:print_format=summary" -ar 48000 -c:a pcm_s24le "$OUT" 2>&1 | grep -E "Normalization Type|Output Integrated|Output True Peak"
# Ajuste fino: o loudnorm linear para a poucos décimos do alvo.
I=$(ffmpeg -hide_banner -i "$OUT" -af ebur128 -f null - 2>&1 | sed -n 's/^ *I: *\(-*[0-9.]*\) LUFS/\1/p' | tail -1)
G=$(echo "-14 - ($I)" | bc -l)
# Ganho positivo pode estourar o pico: limitador final sobreamostrado (192 kHz, -1,8 dB) para segurar o true peak.
ffmpeg -hide_banner -y -i "$OUT" -af "volume=${G}dB,aresample=192000,alimiter=limit=0.81:attack=1:release=40:level=disabled,aresample=48000" -c:a pcm_s24le "$OUT.trim.wav" 2>/dev/null && mv "$OUT.trim.wav" "$OUT"
echo "Ajuste fino: ${G} dB"
ffmpeg -hide_banner -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):" | tail -2
rm -f "$PRE"
