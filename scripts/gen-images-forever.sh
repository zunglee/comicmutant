#!/bin/sh
# Keep generating until every prompt has an image. On billing stop (exit 2), wait 15 min and try again.
cd "$(dirname "$0")/.." || exit 1
while :; do
  node scripts/gen-images.mjs "$@"; rc=$?
  [ $rc -eq 0 ] && [ "$(node -e "const fs=require('fs');const p=require('./content/image-prompts.json');console.log(p.filter(x=>!fs.existsSync(x.out+'.webp')).length)")" = 0 ] && exit 0
  [ $rc -eq 2 ] && sleep 900 || sleep 60
done
