#!/bin/bash
# Compress a full testimonial video for the web and register it.
#   tools/add-video.sh 1 path/to/original.mp4     (1, 2 or 3 = card order on the site)
# Output: static/assets/video/testimonial-N.mp4 (H.264 + AAC sound, longest side max 1280px, streams instantly)
#         static/assets/video/testimonial-N.webp (poster frame), and videos.json (duration + shape shown/used by the site)
set -e
N="$1"; SRC="$2"; OUT="static/assets/video"
[ -f "$SRC" ] || { echo "File not found: $SRC"; exit 1; }
ffmpeg -loglevel error -y -i "$SRC" -vf "scale='if(gt(iw,ih),min(1280,iw),-2)':'if(gt(iw,ih),-2,min(1280,ih))'" \
  -c:v libx264 -preset veryfast -crf 26 -pix_fmt yuv420p -c:a aac -b:a 128k -ac 2 -movflags +faststart "$OUT/testimonial-$N.mp4"
ffmpeg -loglevel error -y -ss 1 -i "$OUT/testimonial-$N.mp4" -frames:v 1 "$OUT/testimonial-$N.webp"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/testimonial-$N.mp4")
WH=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "$OUT/testimonial-$N.mp4")
node -e "
const fs=require('fs'),f='$OUT/videos.json';const j=fs.existsSync(f)?JSON.parse(fs.readFileSync(f)):{};
const s=Math.round($DUR);const [w,h]='$WH'.split(',').map(Number);
j['$N']={dur:Math.floor(s/60)+':'+String(s%60).padStart(2,'0'),w,h};fs.writeFileSync(f,JSON.stringify(j,null,1));console.log('testimonial-$N',j['$N'])"
du -h "$OUT/testimonial-$N.mp4"
