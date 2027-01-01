#!/usr/bin/env bash
# Thư viện hệ thống và phông chữ cho TRÌNH DUYỆT NGẦM trên máy chủ Linux (VPS). Chạy bằng root, một lần, chạy lại không sao.
# Bản thân trình duyệt thì TISA Agent tự tải về bằng tài khoản thường, không cần root.
set -u
[ "$(uname -s)" = "Linux" ] || exit 0
if [ "$(id -u)" != 0 ]; then echo "Cần quyền root. Chạy lại có chữ sudo ở đầu: sudo bash $0"; exit 1; fi
export DEBIAN_FRONTEND=noninteractive NEEDRESTART_MODE=a

if command -v apt-get >/dev/null 2>&1; then
  goi() { apt-get -o DPkg::Lock::Timeout=300 "$@"; }
  goi update -qq >/dev/null 2>&1 || true
  # Ubuntu 24.04, Debian 13 đổi tên vài gói (thêm đuôi t64): gói nào có trên máy này thì lấy đúng tên đó.
  cac=""
  for g in libnss3 libnspr4 libdbus-1-3 libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 libpango-1.0-0 libcairo2 libx11-6 libxcb1 libxext6 \
           libatk1.0-0 libatk-bridge2.0-0 libatspi2.0-0 libcups2 libdrm2 libasound2 libglib2.0-0 libexpat1 \
           fonts-liberation fonts-noto-core fonts-noto-color-emoji ca-certificates; do
    if apt-cache show "${g}t64" >/dev/null 2>&1; then cac="$cac ${g}t64"
    elif apt-cache show "$g" >/dev/null 2>&1; then cac="$cac $g"; fi
  done
  # VPS mới thuê hay tự cập nhật đúng lúc này: thử lại một lần. Vẫn vướng thì cài từng gói, một gói hỏng không kéo theo cả loạt.
  # shellcheck disable=SC2086
  if ! goi install -y -qq --no-install-recommends $cac >/dev/null 2>&1; then
    sleep 15; goi update -qq >/dev/null 2>&1 || true
    if ! goi install -y -qq --no-install-recommends $cac >/dev/null 2>&1; then
      hong=""
      for g in $cac; do goi install -y -qq --no-install-recommends "$g" >/dev/null 2>&1 || hong="$hong $g"; done
      [ -z "$hong" ] || { echo "Chưa cài được:$hong. TISA Agent sẽ tự lấy phần còn thiếu khi chạy."; exit 1; }
    fi
  fi
elif command -v dnf >/dev/null 2>&1; then
  dnf install -y -q nss nspr dbus-libs libxkbcommon libXcomposite libXdamage libXfixes libXrandr mesa-libgbm pango cairo atk at-spi2-atk at-spi2-core cups-libs \
    libdrm alsa-lib liberation-fonts google-noto-sans-fonts google-noto-emoji-color-fonts >/dev/null || { echo "Chưa cài đủ thư viện cho trình duyệt."; exit 1; }
else
  echo "Máy này không có apt hay dnf, chưa tự cài được thư viện cho trình duyệt."; exit 1
fi
echo "Xong. Về lại TISA Agent, bấm nút Trình duyệt là dùng được."
