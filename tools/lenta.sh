#!/bin/bash
# Лента первого экрана: 10 роликов media/fly/01..10.mp4 -> один на всех (сетка 5x2).
# Заменил ролик в media/fly -> запусти: bash tools/lenta.sh, потом подними ?v= в index.html И у fly.webp / fly.mp4 / all.mp4 в index.html, style.css, app.js (иначе у людей старая лента из кэша)
cd "$(dirname "$0")/../media" || exit 1
build() { # ширина высота кадры crf файл
  local I="" F="" L="" P="" w=$1 h=$2
  for i in 0 1 2 3 4 5 6 7 8 9; do
    I="$I -stream_loop -1 -t 4 -i fly/$(printf %02d $((i+1))).mp4"; F="$F[$i:v]fps=$3,scale=$w:$h,setsar=1[v$i];"; L="$L[v$i]"; P="$P|$((i%5*w))_$((i/5*h))"
  done
  nice -n 10 ffmpeg -v error -y $I -filter_complex "$F${L}xstack=inputs=10:layout=${P#|}[o]" -map "[o]" -t 4 -c:v libx264 -pix_fmt yuv420p -crf $4 -preset slow -g 48 -threads 6 -movflags +faststart "$5"
}
build 324 576 25 27 fly/all.mp4 && build 270 480 24 31 m/fly.mp4 && ffmpeg -v error -y -i m/fly.mp4 -frames:v 1 -c:v libwebp -quality 62 m/fly.webp && ls -la fly/all.mp4 m/fly.mp4 m/fly.webp
