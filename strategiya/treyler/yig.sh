#!/bin/bash
# Kadrlar, matn va musiqani bitta videoga yig'adi: yig.sh <ish papkasi> <tovush.wav> <chiqish.mp4>. Ish papkasida kadr/<sahna>/NNNN.jpg va yozuv/NNNN.png bo'lishi kerak
set -e; cd "$1"; rm -rf hamma; mkdir hamma; i=0
for x in chorsu darvoza kotarilish bosqin qurish qoshin karvon yaylim zarba koprik qalqon uygonish yurish nur yiqilish yakun; do for f in kadr/$x/*.jpg; do ln -s "../$f" hamma/$(printf %04d $i).jpg; i=$((i+1)); done; done; echo "jami $i kadr"
ffmpeg -loglevel error -y -framerate 30 -i hamma/%04d.jpg -framerate 30 -i yozuv/%04d.png -i "$2" -filter_complex "[0:v]eq=contrast=1.12:brightness=-.05:saturation=.92:enable='between(t,8,16.49)',eq=contrast=1.06:saturation=1.05[a];[a][1:v]overlay=format=auto,format=yuv420p[v];[2:a]acompressor=threshold=-18dB:ratio=3:attack=12:release=220:makeup=4dB,loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000[s]" -map "[v]" -map "[s]" -c:v libx264 -preset medium -crf 20 -profile:v high -movflags +faststart -c:a aac -b:a 256k -t 60 "$3"
