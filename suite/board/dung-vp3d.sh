#!/bin/sh
# Đóng gói cảnh 3D Văn phòng (vp3d-src/) thành public/vp3d.js. Chỉ cần chạy khi sửa vp3d-src. Cần Node và mạng lần đầu.
# Cách dùng: sh suite/board/dung-vp3d.sh
set -e
cd "$(dirname "$0")"
TAM="${VP3D_TAM:-$(mktemp -d)}"
if [ ! -d "$TAM/node_modules/three" ]; then
  (cd "$TAM" && npm init -y >/dev/null && npm i --silent --no-audit --no-fund three@0.187 postprocessing@6.39.6 n8ao@2.1.2 esbuild@0.28.2)
fi
rm -rf "$TAM/src"; cp -R vp3d-src "$TAM/src"
"$TAM/node_modules/.bin/esbuild" "$TAM/src/chinh.js" --bundle --minify --format=iife --target=es2020 --legal-comments=none --outfile=public/vp3d.js \
  --banner:js="/* TISA Văn phòng 3D. Mã nguồn: suite/board/vp3d-src, đóng gói bằng suite/board/dung-vp3d.sh. Gồm three.js (MIT), postprocessing (Zlib), n8ao (CC0), giấy phép đầy đủ ở vp3d-giay-phep.txt */"
ls -l public/vp3d.js
