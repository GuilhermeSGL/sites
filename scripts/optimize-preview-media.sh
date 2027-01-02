#!/usr/bin/env bash
set -euo pipefail
for src in m/ac05328b85d84c.mp4 s/harlow/navalha.mp4 s/oat-ember/filme.mp4 v/lenha-boa-premium.mp4 v/fiovivo.mp4; do
  test -f "$src"
  dst="optimized/${src}"
  mkdir -p "$(dirname "$dst")"
  ffmpeg -nostdin -y -i "$src" -map 0:v:0 -map '0:a:0?' -vf "scale=w='min(960,iw)':h=-2" -c:v libx264 -preset slow -crf 25 -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart "$dst"
  if [ "$(stat -c%s "$dst")" -ge "$(stat -c%s "$src")" ]; then rm "$dst"; echo "No savings: $src"; else echo "$src $(stat -c%s "$src") -> $(stat -c%s "$dst")"; fi
done
