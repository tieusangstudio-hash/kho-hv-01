#!/bin/bash
# ============================================================
# TISA Agent - them mot VPS (Ubuntu 22.04, 24.04 hoac Debian 12) vao Nhieu may bang MOT lenh (V6.09)
#
#   curl -fsSL https://raw.githubusercontent.com/tieusangstudio-hash/tisa-bot/main/packaging/linux/them-may.sh | bash -s -- '<loi moi>'
#
# Lenh nay lay o may chinh: He thong -> Nhieu may -> Them may -> VPS. Loi moi dung mot lan, het han sau 15 phut.
# Cung cach lam voi ban Mac (packaging/macos/them-may.sh), khac ba cho:
#   - can quyen root de cai cong cu cua Ubuntu; TISA Agent chay bang tai khoan thuong (install.sh tu tao), tu bat khi VPS khoi dong lai;
#   - VPS khong co man hinh: xong thi quay ve trang Nhieu may tren may tinh, khong mo trinh duyet;
#   - khong mo cong nao ra Internet, vao bang link rieng cua may do TISA Agent tao.
# Dut giua chung thi chay lai DUNG lenh cu la lam tiep.
# Ca tep nam trong ham chinh(): lenh doc tep nay tu ong dan, chuong trinh con doc nham vao ong la mat phan con lai.
# ============================================================
set -u

chinh() {
  local MOI="${1:-}" NGUON="${TISA_NGUON_CAI:-https://raw.githubusercontent.com/tieusangstudio-hash/tisa-bot/main/packaging}"
  PORT="${TISA_PORT:-7777}"
  X=$'\033[0;36m'; L=$'\033[0;32m'; V=$'\033[0;33m'; D=$'\033[0;31m'; N=$'\033[0m'
  [ -t 1 ] || { X=""; L=""; V=""; D=""; N=""; }
  export DEBIAN_FRONTEND=noninteractive NEEDRESTART_MODE=a
  umask 022        # VPS siết sẵn umask 077 thì Claude, Node cài ra chỉ root đọc được, TISA Agent không chạy nổi

  [ "$(uname -s)" = "Linux" ] || chet "Lệnh này dành cho VPS chạy Linux. Máy Mac, máy Windows: ở máy chính chọn đúng loại máy rồi chép lệnh khác."
  if [ "$(id -u)" != 0 ]; then
    command -v sudo >/dev/null 2>&1 || chet "Cần quyền root. Đăng nhập VPS bằng tài khoản root rồi dán lại lệnh."
    local ban; ban="$(mktemp)"
    curl -fsSL "$NGUON/linux/them-may.sh" -o "$ban" || chet "Không tải được bộ cài. Kiểm tra mạng rồi chạy lại lệnh."
    if [ -r /dev/tty ] && (: < /dev/tty) 2>/dev/null; then exec sudo env TISA_NGUON_CAI="$NGUON" TISA_PORT="$PORT" bash "$ban" "$MOI" < /dev/tty; fi
    exec sudo -n env TISA_NGUON_CAI="$NGUON" TISA_PORT="$PORT" bash "$ban" "$MOI"
  fi
  command -v apt-get >/dev/null 2>&1 || chet "Chỉ hỗ trợ Ubuntu hoặc Debian. Ở trang quản lý VPS, chọn cài lại hệ điều hành Ubuntu 24.04."

  MOI="$(printf '%s' "$MOI" | tr -d ' \r\n\t')"
  TRAM="${MOI%%#*}"; TRAM="${TRAM%/}"
  local duoi="${MOI##*#}"
  MA="$(printf '%s' "${duoi%%.*}" | tr -cd 'A-Za-z0-9' | tr 'a-z' 'A-Z')"
  KHOA_MOI="${duoi##*.}"
  case "$TRAM" in https://*|http://127.0.0.1:*) ;; *) chet "Lệnh bị thiếu. Quay lại máy chính, bấm Chép rồi dán lại nguyên dòng." ;; esac
  if [ "${#MA}" -ne 8 ] || [ "${#KHOA_MOI}" -ne 26 ]; then chet "Lệnh bị thiếu. Quay lại máy chính, bấm Chép rồi dán lại nguyên dòng."; fi

  # Da cai roi thi doc noi cai, noi giu du lieu trong dich vu he thong
  local dv="/etc/systemd/system/tisa.service" wd=""
  THU_MUC="${TISA_INSTALL_DIR:-/opt/TISABot}"; TRANG_THAI=""
  if [ -f "$dv" ]; then
    wd="$(sed -n 's/^WorkingDirectory=//p' "$dv" | head -1)"
    [ -n "$wd" ] && [ -d "${wd%/server}/.git" ] && THU_MUC="${wd%/server}"
    TRANG_THAI="$(sed -n 's/^Environment="\{0,1\}TISA_STATE_DIR=\([^"]*\).*/\1/p' "$dv" | head -1)"
    wd="$(sed -n 's/^Environment="\{0,1\}TISA_PORT=\([0-9]*\).*/\1/p' "$dv" | head -1)"
    [ -n "$wd" ] && PORT="$wd"
  fi
  [ -n "$TRANG_THAI" ] && [ -d "$TRANG_THAI" ] || TRANG_THAI="$THU_MUC/server"

  local ram trong
  ram=$(awk '/MemTotal/{print int($2/1024)}' /proc/meminfo)
  trong=$(df -Pm /opt 2>/dev/null | awk 'NR==2{print $4}')
  echo ""
  echo "  ${X}Thêm VPS này vào TISA Agent${N}"
  echo "  $(. /etc/os-release; echo "$PRETTY_NAME"), RAM $ram MB, trống ${trong:-?} MB. Không cần làm gì thêm, cứ để cửa sổ này mở."
  echo ""

  local sach="$TRANG_THAI/nhieu-may/cau-hinh.json"
  if [ -f "$sach" ] && grep -Eq '"bat": *true' "$sach"; then
    chet "Máy này đã ở trong Nhiều máy rồi, không cần thêm nữa. Muốn chuyển sang nhóm khác thì mở TISA Agent của VPS, Hệ thống, Nhiều máy, bấm Tách máy này ra."
  fi
  [ "$ram" -ge 1700 ] || chet "VPS này có $ram MB RAM. TISA Agent cần từ 2 GB, nên dùng 4 GB."
  local can=8000; [ -x "$THU_MUC/.venv/bin/python" ] && can=2000
  [ "${trong:-99999}" -ge "$can" ] || chet "VPS còn $trong MB trống, cần ít nhất $((can / 1000)) GB."

  SO=/var/tmp/tisa-them-may
  mkdir -p "$SO" && chmod 700 "$SO"
  GHI=/var/log/tisa-them-may.log; TIEN="$SO/tien-do"
  : > "$GHI"; chmod 600 "$GHI"; echo "Đang chuẩn bị" > "$TIEN"
  local so_ghep="$SO/ghep-$MA"

  # ---- 1. dung ma ghep
  buoc 1 "Nối với máy chính"
  if [ -f "$so_ghep" ]; then
    # shellcheck disable=SC1090
    . "$so_ghep"
  else
    local ten tra
    ten="VPS $(hostname | tr -d '"\\\000-\037' | cut -c1-46)"
    tra="$(goi POST /ghep "{\"ma\":\"$MA\",\"ten\":\"$ten\",\"he\":\"linux\",\"ban\":\"Đang chuẩn bị\"}" "")" || chet "Không nối được với máy chính. Kiểm tra mạng rồi chạy lại lệnh."
    MAY_ID="$(o "$tra" may_id)"; KHOA_MAY="$(o "$tra" khoa)"; GOI="$(o "$tra" goi)"
    if [ -z "$MAY_ID" ] || [ -z "$KHOA_MAY" ] || [ -z "$GOI" ]; then
      chet "$(o "$tra" loi | sed 's/Tạo mã mới ở máy chính\.//') Lệnh chỉ dùng được một lần trong 15 phút. Ở máy chính bấm Thêm máy lấy lệnh mới."
    fi
    TEN_MAY="$ten"
    ( umask 077; printf 'MAY_ID=%q\nKHOA_MAY=%q\nGOI=%q\nTEN_MAY=%q\n' "$MAY_ID" "$KHOA_MAY" "$GOI" "$TEN_MAY" > "$so_ghep" )
  fi
  xong "Đã nối"
  bao_nhip &
  NHIP_PID=$!
  trap thoi_nhip EXIT

  # ---- 2. cai hoac cap nhat TISA Agent
  if [ -d "$THU_MUC/.git" ] && [ -x "$THU_MUC/.venv/bin/python" ] && [ -f "$dv" ]; then
    buoc 2 "Cập nhật TISA Agent trên VPS này"
    cap_nhat
  else
    buoc 2 "Cài TISA Agent (khoảng 5 đến 15 phút)"
    cai_moi "$ram"
    TRANG_THAI="$THU_MUC/server"
  fi
  cho_may_chu || chet "TISA Agent chưa chạy lên được. Chạy lại đúng lệnh này để làm tiếp. Nhật ký: $GHI và journalctl -u tisa"
  xong "TISA Agent đang chạy"

  # ---- 3. nhan cai dat
  buoc 3 "Nhận cài đặt, khóa API, kết nối từ máy chính"
  [ -f "$THU_MUC/server/tisa_them_may.py" ] || chet "Bản TISA Agent trên VPS này chưa hỗ trợ lệnh thêm máy."
  local chu; chu="$(chu_nha)"
  ( umask 077; mkdir -p "$TRANG_THAI/nhieu-may"
    printf '{"tram":"%s","may_id":"%s","khoa":"%s","goi":"%s","khoa_moi":"%s","ten":"%s"}' \
      "$TRAM" "$MAY_ID" "$KHOA_MAY" "$GOI" "$KHOA_MOI" "$TEN_MAY" > "$TRANG_THAI/nhieu-may/cho-ghep.tam" )
  chown -R "$chu": "$TRANG_THAI/nhieu-may"
  mv "$TRANG_THAI/nhieu-may/cho-ghep.tam" "$TRANG_THAI/nhieu-may/cho-ghep.json"
  thoi_nhip
  curl -s -m 20 -X POST "http://127.0.0.1:$PORT/tisa-nhieu-may/nhan/tu-ghep" >/dev/null 2>&1
  local tra gd im=0
  while :; do
    tra="$(curl -s -m 8 "http://127.0.0.1:$PORT/tisa-nhieu-may/nhan/tu-ghep" 2>/dev/null)"
    gd="$(o "$tra" gd)"
    case "$gd" in
      xong) break ;;
      loi) dong ""; chet "$(o "$tra" loi) Chạy lại đúng lệnh này để làm tiếp." ;;
      khong_co) im=$((im + 1)); [ "$im" -gt 40 ] && chet "Chưa nhận được cài đặt. Chạy lại đúng lệnh này để làm tiếp." ;;
      "") im=$((im + 1)); [ "$im" -gt 200 ] && chet "TISA Agent chưa lên lại. Chạy lại đúng lệnh này để làm tiếp."; dong "Đang khởi động lại TISA Agent..." ;;
      *) im=0; dong "$(o "$tra" chu) $(so "$tra" phan_tram)%" ;;
    esac
    sleep 3
  done
  dong ""
  xong "Đã nhận đủ cài đặt"

  rm -rf "$SO"
  echo ""
  echo "  ${L}XONG. TISA Agent đã chạy trên VPS này, tự bật lại mỗi khi VPS khởi động.${N}"
  echo "  Đóng cửa sổ này được rồi. Về lại trang Nhiều máy trên máy tính, làm nốt hai việc:"
  echo "  1. Ở dòng $TEN_MAY bấm Mở máy này, vào Hệ thống, Models, đăng nhập Claude hoặc ChatGPT."
  echo "  2. Bấm Cho làm máy chính ở dòng $TEN_MAY, tắt máy tính thì VPS vẫn trả lời khách."
  echo ""
}

# ---------------------------------------------------------------- ham phu
buoc() { echo "  ${X}[$1/3]${N} $2"; }
xong() { echo "        ${L}Xong${N}  $1"; }
dong() { [ -t 1 ] && printf '\r\033[K        %s' "$1" || { [ -n "$1" ] && [ "$1" != "${DONG_CU:-}" ] && echo "        $1"; DONG_CU="$1"; }; return 0; }
chet() { echo ""; echo "  ${D:-}[!]${N:-} $1"; echo ""; exit 1; }
# VPS moi chua chac co jq nen dung sed. Tram va TISA Agent tra JSON mot dong.
o() { printf '%s' "$1" | sed -n 's/.*"'"$2"'": *"\([^"]*\)".*/\1/p' | head -1; }
so() { printf '%s' "$1" | sed -n 's/.*"'"$2"'": *\([0-9]*\).*/\1/p' | head -1; }
apt() { apt-get -o DPkg::Lock::Timeout=300 "$@"; }      # VPS moi tao hay tu cap nhat luc dau, doi no nha khoa

goi() {   # goi <method> <duong> <than> <xac thuc> : in cau tra loi, ke ca khi Tram bao loi (4xx)
  local h=(-H "Content-Type: application/json" -H "User-Agent: tisa-bot")
  [ -n "$4" ] && h+=(-H "Authorization: Bearer $4")
  curl -s -m 30 --retry 3 --retry-connrefused -X "$1" "${h[@]}" --data-binary "$3" "$TRAM/_tram/api$2"
}

bao_nhip() {   # may chinh thay tien do cua VPS
  local ban
  while :; do
    ban="$(cat "$TIEN" 2>/dev/null)"
    goi POST /nhip "{\"dia_chi\":\"\",\"ban\":\"${ban:-Đang cài TISA Agent}\",\"he\":\"linux\",\"ten\":\"$TEN_MAY\"}" "$MAY_ID.$KHOA_MAY" >/dev/null 2>&1
    sleep 10
  done
}

thoi_nhip() { [ -n "${NHIP_PID:-}" ] && { kill "$NHIP_PID"; wait "$NHIP_PID"; } 2>/dev/null; NHIP_PID=""; return 0; }

khoe() { curl -sf -m 3 -o /dev/null "http://127.0.0.1:$PORT/health"; }

cho_may_chu() {
  local i
  for i in $(seq 1 90); do
    khoe && return 0
    [ "$i" = 30 ] && systemctl restart tisa >>"$GHI" 2>&1
    sleep 2
  done
  return 1
}

chu_nha() { stat -c %U "$THU_MUC/.git"; }     # tai khoan thuong ma TISA Agent dang chay bang

nhu_chu() {   # chay mot lenh bang tai khoan do, voi nha cua no
  local chu; chu="$(chu_nha)"
  if [ "$chu" = root ]; then "$@"; return; fi
  loginctl enable-linger "$chu" >/dev/null 2>&1 || true
  runuser -u "$chu" -- env HOME="$(getent passwd "$chu" | cut -d: -f6)" USER="$chu" LOGNAME="$chu" XDG_RUNTIME_DIR="/run/user/$(id -u "$chu")" "$@"
}

cap_nhat() {
  local cu moi
  cu="$(nhu_chu git -C "$THU_MUC" rev-parse HEAD 2>/dev/null)"
  moi="$(git ls-remote "${TISA_REPO:-https://github.com/tieusangstudio-hash/tisa-bot.git}" refs/heads/main 2>/dev/null | cut -f1)"
  if [ -n "$moi" ] && [ "$cu" != "$moi" ] && ! nhu_chu git -C "$THU_MUC" merge-base --is-ancestor "$moi" HEAD 2>/dev/null; then
    echo "Đang cập nhật TISA Agent" > "$TIEN"
    ( cd "$THU_MUC" && nhu_chu .venv/bin/python server/updater.py --old-sha "$cu" --old-version "$(cat VERSION 2>/dev/null)" --port "$PORT" ) >>"$GHI" 2>&1 </dev/null \
      || echo "        ${V}Chưa cập nhật được, dùng bản đang có.${N}"
  fi
}

cai_moi() {
  local d pt
  echo "Đang cài TISA Agent 5%" > "$TIEN"; dong "Cài công cụ của Ubuntu..."
  apt update -qq >>"$GHI" 2>&1 || true
  apt install -y -qq git curl ca-certificates python3 python3-venv python3-pip rsync >>"$GHI" 2>&1 </dev/null \
    || { dong ""; chet "Chưa cài được công cụ của Ubuntu. VPS mới tạo hay tự cập nhật lúc đầu, đợi vài phút rồi chạy lại đúng lệnh này."; }
  if [ "$1" -lt 3500 ] && [ "$(swapon --noheadings --show=NAME | wc -l)" = 0 ] && [ ! -e /swapfile ]; then      # RAM 2 GB: them bo nho du phong
    if fallocate -l 2G /swapfile 2>/dev/null && chmod 600 /swapfile && mkswap /swapfile >/dev/null 2>&1 && swapon /swapfile 2>/dev/null; then
      echo '/swapfile none swap sw 0 0' >> /etc/fstab
    else rm -f /swapfile; fi
  fi
  timedatectl set-timezone Asia/Ho_Chi_Minh >/dev/null 2>&1 || true
  if [ ! -d "$THU_MUC/.git" ]; then
    [ -z "$(ls -A "$THU_MUC" 2>/dev/null)" ] || { dong ""; chet "Thư mục $THU_MUC đã có tệp khác, chưa dám cài đè."; }
    echo "Đang cài TISA Agent 20%" > "$TIEN"; dong "Đang tải TISA Agent..."
    rm -rf "$THU_MUC.dang-cai"; mkdir -p "$(dirname "$THU_MUC")"
    git clone -q --filter=blob:none --branch main "${TISA_REPO:-https://github.com/tieusangstudio-hash/tisa-bot.git}" "$THU_MUC.dang-cai" >>"$GHI" 2>&1 </dev/null \
      || { dong ""; chet "Không tải được TISA Agent. Kiểm tra mạng của VPS rồi chạy lại đúng lệnh này."; }
    rmdir "$THU_MUC" 2>/dev/null || true
    mv "$THU_MUC.dang-cai" "$THU_MUC" || { dong ""; chet "Không tạo được $THU_MUC."; }
  fi
  # install.sh doi thu muc sang tai khoan thuong; chay lai lan hai bang root thi git doi hoi dong nay
  git config --global --get-all safe.directory 2>/dev/null | grep -qx "$THU_MUC" || git config --global --add safe.directory "$THU_MUC"
  echo "Đang cài TISA Agent 35%" > "$TIEN"; dong "Đang cài các phần AI và thư viện, bước này lâu nhất..."
  TISA_PORT="$PORT" bash "$THU_MUC/install.sh" </dev/null 2>&1 | while IFS= read -r d; do
    printf '%s\n' "$d" | sed 's/\(Password: *\).*/\1(xem .env)/' >> "$GHI"
    pt=""
    case "$d" in
      *"Installing Node"*) pt=45 ;;
      *"Claude Code CLI"*) pt=55 ;;
      *"Codex CLI"*) pt=65 ;;
      *"Creating virtualenv"*) pt=75 ;;
      *"systemd service"*) pt=95; dong "Đang bật TISA Agent..." ;;
    esac
    [ -n "$pt" ] && echo "Đang cài TISA Agent $pt%" > "$TIEN"
  done
  d="${PIPESTATUS[0]}"
  dong ""
  [ "$d" = 0 ] || { tail -n 12 "$GHI"; chet "Cài TISA Agent chưa xong. Chạy lại đúng lệnh này để làm tiếp, phần đã cài sẽ được bỏ qua. Nhật ký: $GHI"; }
}

chinh "$@"
