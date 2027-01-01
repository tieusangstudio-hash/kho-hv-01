"""tisa_cai_vps.py - "Cài VPS giúp tôi" (V6.10, chủ 30/12/2026: "hướng dẫn đăng ký gói giống anh luôn rồi từng bước bấm vô nút nào để học viên có thể nhờ
TISA Agent làm hết tất cả cho tiện").

Người dùng thuê VPS xong chỉ điền địa chỉ và mật khẩu. TISA Agent trên máy tính của họ tự dò cổng đăng nhập (BKNS dùng 26266, nơi khác dùng 22), vào VPS,
xem có hợp không, chạy đúng bộ cài đang có (packaging/linux/them-may.sh, hoặc lệnh lấy ở tisaagent.com) rồi báo phần trăm. Không ai phải gõ dòng lệnh.

Ba điều giữ chắc:
  - Mật khẩu VPS chỉ nằm trong bộ nhớ của lượt cài đang chạy. Không ghi ra tệp, không vào nhật ký, không trả về trang, không gửi đi đâu ngoài chính VPS đó.
  - Bộ cài chạy tách hẳn trên VPS: máy tính tắt, mất mạng hay TISA Agent khởi động lại thì VPS vẫn cài tiếp. Bấm lại là theo dõi tiếp hoặc làm tiếp, không cài hai lần.
  - Chỉ chạy bộ cài của TISA. Dòng người dùng dán vào chỉ được lấy ra mã, không bao giờ chạy nguyên văn.
"""
from __future__ import annotations

import base64
import hashlib
import importlib
import ipaddress
import json
import math
import os
import re
import secrets
import shlex
import socket
import subprocess
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import config as cfgmod

ROOT = Path(__file__).resolve().parent.parent
GOI_SSH = "paramiko>=4,<6"
CONG_THU = (22, 26266, 2222, 22022, 2200, 10022, 2022)       # 26266: BKNS. Người dùng điền cổng thì chỉ thử đúng cổng đó.
CHO_VPS_LEN = 420            # giây chờ một VPS vừa thuê khởi động xong
CHO_CAI = 45 * 60            # quá chừng này thì thôi theo dõi, bộ cài trên VPS vẫn chạy
NHIP_XEM = 4                 # giây giữa hai lần hỏi VPS làm tới đâu
NHO = 1700                   # MB RAM ít nhất, cùng số với bộ cài
NHA_VPS = "/root/.tisa-cai-giup"
HAN_XIN = 1800               # giây: lượt xin lệnh ở tisaagent.com còn nhận câu trả lời

_khoa = threading.Lock()
_viec: dict = {}             # tình trạng cho trang xem. KHÔNG BAO GIỜ đặt mật khẩu hay lệnh cài vào đây.
_xin: dict = {}              # {"n": số xác nhận, "het": giờ, "ma": mã cài TM-...} của lượt xin lệnh ở tisaagent.com
_huy = threading.Event()


class LoiVps(Exception):
    """Lỗi nói được với người dùng. `ma` để trang biết nên hiện nút gì."""

    def __init__(self, chu: str, ma: str = ""):
        super().__init__(chu)
        self.ma = ma


def _so_tep() -> Path:
    return Path(cfgmod.STATE_DIR) / "cai-vps.json"


def _doc() -> dict:
    try:
        d = json.loads(_so_tep().read_text(encoding="utf-8"))
        return d if isinstance(d, dict) else {}
    except (OSError, ValueError):
        return {}


def _ghi(d: dict) -> None:
    p = _so_tep()
    try:
        p.parent.mkdir(parents=True, exist_ok=True)
        t = p.with_suffix(".tam")
        t.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
        os.replace(t, p)
    except OSError:
        pass


def _he_moi() -> bool:
    try:
        import tisa_he
        return bool(tisa_he.moi())
    except Exception:  # noqa: BLE001 - bản cũ chưa có tệp này
        return False


# ================================================================ đọc thứ người dùng điền
def tach_dia_chi(chu: str) -> tuple:
    """"ssh -p 26266 root@1.2.3.4", "root@1.2.3.4", "1.2.3.4:26266" đều hiểu. Trả (địa chỉ, cổng hoặc 0, tên đăng nhập hoặc "")."""
    s = re.sub(r"^\s*ssh\s+", "", str(chu or "").strip())
    cong = 0
    m = re.search(r"(?:^|\s)-p\s*(\d{1,5})(?=\s|$)", s)
    if m:
        cong, s = int(m.group(1)), (s[:m.start()] + " " + s[m.end():])
    s = re.sub(r"^\w+://", "", s.strip()).strip("/ \t")
    ten = ""
    if "@" in s:
        ten, s = s.split("@", 1)
    m = re.fullmatch(r"([^\s:]+):(\d{1,5})", s)
    if m:
        s, cong = m.group(1), cong or int(m.group(2))
    s = s.strip("[] .")
    try:
        ip = ipaddress.ip_address(s)
        if (ip.is_loopback or ip.is_unspecified or ip.is_multicast or ip.is_link_local) and not os.getenv("TISA_CAI_VPS_THU"):
            raise LoiVps("Địa chỉ này không phải của VPS. Chép lại địa chỉ IP ở trang quản lý VPS.", "dia_chi")
    except ValueError:
        if re.fullmatch(r"[\d.]+", s) or not re.fullmatch(r"(?=.{4,253}$)([A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,}", s):
            raise LoiVps("Địa chỉ VPS chưa đúng. Địa chỉ có dạng 103.12.34.56.", "dia_chi") from None
    if cong and not 0 < cong < 65536:
        raise LoiVps("Số cổng chưa đúng.", "dia_chi")
    if ten and not re.fullmatch(r"[a-z_][\w.-]{0,31}", ten):
        ten = ""
    return s, cong, ten


def ma_cai(chu: str) -> str:
    """Lấy mã cài TM-XXXX-XXXX-XXXX-XXXX trong dòng lệnh của tisaagent.com. Chỉ lấy mã, phần còn lại bỏ."""
    m = re.search(r"\bTM(?:-[A-Z0-9]{4}){4}\b", str(chu or "").upper())
    return m.group(0) if m else ""


# ================================================================ vào VPS
def thu_vien(bao=lambda chu: None):
    """Thư viện SSH. Chưa có thì cài vào chính Python của TISA Agent, một lần (vài MB, không biên dịch gì)."""
    try:
        return importlib.import_module("paramiko")
    except ImportError:
        pass
    bao("Đang chuẩn bị công cụ đăng nhập VPS, chỉ lần đầu mới cần...")
    an = {"creationflags": getattr(subprocess, "CREATE_NO_WINDOW", 0)} if os.name == "nt" else {}
    try:
        r = subprocess.run([sys.executable, "-m", "pip", "install", "--disable-pip-version-check", "-q", "--prefer-binary", GOI_SSH],
                           stdin=subprocess.DEVNULL, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=600, **an)
        loi = "" if r.returncode == 0 else (r.stderr or r.stdout or "").strip()[-200:]
    except (OSError, subprocess.SubprocessError) as e:
        loi = type(e).__name__
    importlib.invalidate_caches()
    try:
        return importlib.import_module("paramiko")
    except ImportError:
        print(f"[tisa_cai_vps] chưa cài được paramiko: {loi}", file=sys.stderr)
        raise LoiVps("Máy này chưa tải được công cụ đăng nhập VPS. Kiểm tra mạng rồi bấm Thử lại, hoặc dùng cách dán lệnh.", "cong_cu") from None


def _chao(dia_chi: str, cong: int, cho: float = 5.0) -> str:
    """Cổng này có phải cổng đăng nhập không: máy chủ SSH luôn chào "SSH-2.0-..." trước. "ssh", "cham" (nối được mà im), "tu_choi", "im"."""
    try:
        with socket.create_connection((dia_chi, cong), timeout=cho) as s:
            s.settimeout(cho)
            try:
                return "ssh" if s.recv(64).startswith(b"SSH-") else "cham"
            except (OSError, socket.timeout):
                return "cham"
    except ConnectionRefusedError:
        return "tu_choi"
    except OSError:
        return "im"


def do_cong(dia_chi: str, cong: int = 0) -> tuple:
    """(cổng SSH tìm được hoặc 0, {cổng: tình trạng})."""
    ds = (cong,) if cong else CONG_THU
    with ThreadPoolExecutor(max_workers=len(ds)) as ex:
        kq = dict(zip(ds, ex.map(lambda c: _chao(dia_chi, c), ds)))
    return next((c for c in ds if kq[c] == "ssh"), 0), kq


def _dau_khoa(key) -> str:
    return "SHA256:" + base64.b64encode(hashlib.sha256(key.asbytes()).digest()).decode().rstrip("=")


class Vps:
    """Một lượt vào VPS. Giữ mật khẩu trong bộ nhớ để tự nối lại khi rớt mạng, dong() là bỏ."""

    def __init__(self, dia_chi: str, cong: int, ten: str, mat_khau: str, khoa_cu: str = ""):
        self.dia_chi, self.cong, self.ten, self._mk, self.khoa_cu, self.khoa = dia_chi, cong, ten or "root", mat_khau, khoa_cu, ""
        self._c, self._sudo = None, None

    def vao(self) -> None:
        pm = thu_vien()
        toi = self

        class _KhoaMay(pm.MissingHostKeyPolicy):
            # Lần đầu thì nhớ khóa của VPS. Lần sau khóa khác đi: VPS vừa cài lại hệ điều hành, hoặc có máy khác đứng giữa. Dừng TRƯỚC khi gửi mật khẩu.
            def missing_host_key(self, client, hostname, key):
                toi.khoa = _dau_khoa(key)
                if toi.khoa_cu and toi.khoa_cu != toi.khoa:
                    raise LoiVps("VPS này khác với lần trước anh/chị cài. Nếu vừa cài lại hệ điều hành cho VPS thì bấm Đúng, làm tiếp.", "khoa_doi")

        self.dong_noi()
        c = pm.SSHClient()
        c.set_missing_host_key_policy(_KhoaMay())
        try:
            c.connect(self.dia_chi, port=self.cong, username=self.ten, password=self._mk, look_for_keys=False, allow_agent=False,
                      timeout=20, banner_timeout=40, auth_timeout=40)
        except LoiVps:
            c.close()
            raise
        except pm.AuthenticationException as e:
            c.close()
            if isinstance(e, pm.BadAuthenticationType) and not {"password", "keyboard-interactive"} & set(e.allowed_types or []):
                raise LoiVps("VPS này chỉ cho vào bằng SSH key, không nhận mật khẩu. Ở trang quản lý VPS, chọn cài lại hệ điều hành và đặt mật khẩu root.", "chi_khoa") from None
            raise LoiVps("Mật khẩu chưa đúng. Chép lại mật khẩu root ở trang quản lý VPS, đừng để dư khoảng trắng.", "mat_khau") from None
        except (pm.SSHException, OSError, EOFError) as e:
            c.close()
            raise ConnectionError(type(e).__name__) from None
        c.get_transport().set_keepalive(20)
        self._c = c

    def chay(self, bash: str, cho: int = 60) -> tuple:
        """Chạy một đoạn bash bằng quyền root, đưa qua đường nhập nên không hiện trong danh sách tiến trình. Trả (mã, chữ in ra)."""
        if self._c is None:
            self.vao()
        dau = b""
        if self.ten != "root" and self._sudo is None:
            self._sudo = "nopass" if self._mot("sudo -n true", b"", 20)[0] == 0 else "pass"
        if self.ten == "root":
            lenh = "bash -s"
        elif self._sudo == "nopass":
            lenh = "sudo -n bash -s"
        else:
            lenh, dau = "sudo -k -S -p '' bash -s", self._mk.encode() + b"\n"
        return self._mot(lenh, dau + b"{\n" + bash.encode() + b"\n}; exit $?\n", cho)

    def _mot(self, lenh: str, nhap: bytes, cho: int) -> tuple:
        pm = thu_vien()
        try:
            k = self._c.get_transport().open_session(timeout=20)
            k.settimeout(cho)
            k.set_combine_stderr(True)
            k.exec_command(lenh)
            if nhap:
                k.sendall(nhap)
            k.shutdown_write()
            ra, het = b"", time.time() + cho
            while time.time() < het:
                m = k.recv(32768)
                if not m:
                    break
                ra += m
                if len(ra) > 400_000:
                    break
            ma = k.recv_exit_status() if k.exit_status_ready() or not m else -1
            k.close()
        except (pm.SSHException, OSError, EOFError, AttributeError) as e:
            self.dong_noi()
            raise ConnectionError(type(e).__name__) from None
        return ma, ra.decode("utf-8", "replace")

    def dong_noi(self) -> None:
        c, self._c = self._c, None
        if c is not None:
            try:
                c.close()
            except Exception:  # noqa: BLE001
                pass

    def dong(self) -> None:
        self.dong_noi()
        self._mk = ""


# ================================================================ phần chạy trên VPS
KIEM = r"""
D=%(nha)s
. /etc/os-release 2>/dev/null
echo "HE=${ID:-}"; echo "GIONG=${ID_LIKE:-}"; echo "TEN=${PRETTY_NAME:-}"; echo "KIEN_TRUC=$(uname -m)"
echo "RAM=$(awk '/MemTotal/{print int($2/1024)}' /proc/meminfo)"
echo "TRONG=$(df -Pm /opt 2>/dev/null | awk 'NR==2{print $4}')"
echo "MAY=$(hostname)"
[ -d /run/systemd/system ] && echo "DICH_VU=1"
command -v apt-get >/dev/null 2>&1 && echo "APT=1"
t="$(sed -n 's/^Environment="\{0,1\}TISA_STATE_DIR=\([^"]*\).*/\1/p' /etc/systemd/system/tisa.service 2>/dev/null | head -1)"
w="$(sed -n 's/^WorkingDirectory=//p' /etc/systemd/system/tisa.service 2>/dev/null | head -1)"
for x in "$t" "$w" /opt/TISABot/server; do
  [ -n "$x" ] && grep -Eq '"bat": *true' "$x/nhieu-may/cau-hinh.json" 2>/dev/null && echo "TRONG_NHOM=1"
done
[ -s "$D/chay.sh" ] && echo "CO_LENH=1"
[ -s "$D/chay.sh" ] && ls /var/tmp/tisa-them-may/ghep-* >/dev/null 2>&1 && echo "DA_GHEP=1"
p="$(cat "$D/pid" 2>/dev/null)"
[ -n "$p" ] && tr '\0' ' ' < "/proc/$p/cmdline" 2>/dev/null | grep -q "$D/chay.sh" && echo "DANG_CHAY=1"
echo "HET=1"
""" % {"nha": NHA_VPS}

THEO = r"""
D=%(nha)s
echo "MA=$(cat "$D/ma-thoat" 2>/dev/null)"
echo "TIEN=$(cat /var/tmp/tisa-them-may/tien-do 2>/dev/null)"
p="$(cat "$D/pid" 2>/dev/null)"
[ -n "$p" ] && [ -d "/proc/$p" ] && echo "DANG_CHAY=1"
echo "RA<<"
tail -c 6000 "$D/ra.log" 2>/dev/null
""" % {"nha": NHA_VPS}

CHAY = r"""#!/bin/bash
{
D=%(nha)s
umask 022        # thư mục $D khóa riêng rồi. Thừa hưởng 077 của giao_viec thì Node, Claude cài ra chỉ root đọc được, TISA Agent (tài khoản tisa) không chạy nổi
cd /; export HOME=/root
rm -f "$D/ma-thoat"; echo $$ > "$D/pid"
exec > "$D/ra.log" 2>&1 < /dev/null
command -v curl >/dev/null 2>&1 || { apt-get -o DPkg::Lock::Timeout=300 update -qq; apt-get -o DPkg::Lock::Timeout=300 install -y -qq curl ca-certificates; }
rm -f "$D/bo-cai.sh"
for i in 1 2 3 4 5 6; do curl -fsSL -m 60 %(url)s -o "$D/bo-cai.sh" && break; rm -f "$D/bo-cai.sh"; sleep $((i * 3)); done
if [ -s "$D/bo-cai.sh" ]; then env %(bien)s bash "$D/bo-cai.sh" %(tham_so)s; ma=$?
else echo "[!] VPS chưa tải được bộ cài. Kiểm tra mạng của VPS."; ma=90; fi
[ "$ma" = 0 ] && rm -f "$D/chay.sh" "$D/bo-cai.sh"
echo "$ma" > "$D/ma-thoat"
exit "$ma"
}
"""


def giao_viec(url: str = "", tham_so: str = "", bien: dict = None, tu_dau: bool = False) -> str:
    """Đoạn bash đặt việc cài lên VPS và cho chạy tách hẳn khỏi đường nối. `url` rỗng thì chạy lại đúng việc đang dở."""
    d = shlex.quote(NHA_VPS)
    dau = "set -e\numask 077\nmkdir -p %s\nchmod 700 %s\n" % (d, d)
    if tu_dau:
        dau += "rm -f %s/chay.sh %s/ma-thoat %s/ra.log /var/tmp/tisa-them-may/ghep-*\n" % (d, d, d)
    if url:
        tep = CHAY % {"nha": NHA_VPS, "url": shlex.quote(url), "tham_so": shlex.quote(tham_so) if tham_so else "",
                      "bien": " ".join("%s=%s" % (k, shlex.quote(v)) for k, v in sorted((bien or {}).items()))}
        dau += "echo %s | base64 -d > %s/chay.sh\n" % (base64.b64encode(tep.encode()).decode(), d)
    return dau + ("[ -s %s/chay.sh ]\nrm -f %s/ma-thoat %s/ra.log\nset +e\nsetsid nohup bash %s/chay.sh >/dev/null 2>&1 </dev/null &\nsleep 1\necho DA_GIAO\n" % (d, d, d, NHA_VPS))


def _bang(chu: str) -> dict:
    ra = {}
    for d in chu.split("RA<<", 1)[0].splitlines():
        k, co, v = d.partition("=")
        if co and re.fullmatch(r"[A-Z_]+", k.strip()):
            ra[k.strip()] = v.strip()
    return ra


def sach(chu: str) -> list:
    """Bỏ màu, bỏ dòng ghi đè, trả danh sách dòng có chữ."""
    chu = re.sub(r"\x1b\[[0-9;?]*[A-Za-z]", "", chu)
    return [x.strip() for x in re.split(r"[\r\n]+", chu) if x.strip()]


def tien_do(dong: list, tien: str, giay: float) -> tuple:
    """(phần trăm, câu nói cho người dùng) từ chữ của bộ cài. Hai bộ cài: [1/3]..[3/3] (thêm vào nhóm) và [1/4]..[4/4] (tisaagent.com)."""
    b, vt = "", 0
    for i, d in enumerate(dong):
        m = re.match(r"\[(\d)/(\d)\]", d)
        if m:
            b, vt = m.group(0), i
    pt = lambda ds: next((min(100, int(m.group(1))) for d in reversed(ds) for m in [re.search(r"(\d{1,3})%", d)] if m), None)
    bo = lambda n, tu, toi: int(tu + (toi - tu) * (1 - math.exp(-giay / n)))      # bộ cài không báo số thì đi chậm dần, không vượt mốc
    if b in ("[1/3]", "[1/4]"):
        return 12, "Đang cài công cụ của Ubuntu" if b == "[1/4]" else "Đang nối VPS với máy này"
    if b == "[2/3]":
        n = pt([tien or ""])
        return (15 + int(n * .65) if n is not None else 15), "Đang cài TISA Agent và Claude trên VPS"
    if b == "[3/3]":
        n = pt(dong[vt + 1:])
        return 82 + int((n or 0) * .17), "VPS đang nhận cộng sự, kỹ năng, kết nối từ máy này"
    if b == "[2/4]":
        return bo(60, 18, 30), "VPS đang tải TISA Agent"
    if b == "[3/4]":
        return bo(300, 30, 92), "Đang cài TISA Agent và Claude trên VPS"
    if b == "[4/4]":
        return 95, "VPS đang vào tài khoản của anh/chị"
    return 8, "VPS đang tải bộ cài"


def cau_loi(dong: list) -> str:
    for d in reversed(dong):
        m = re.match(r"(?:\[!\]|CHƯA XONG:)\s*(.+)", d)
        if m:
            c = re.sub(r"\s*(?:Chạy lại đúng lệnh này để làm tiếp\.?|Sửa xong thì dán lại.*|Nhật ký:.*|Kiểm tra mạng rồi chạy lại lệnh\.)", "", m.group(1)).strip()
            return re.sub(r"rồi chạy lại đúng lệnh này", "rồi bấm Làm tiếp", c)[:300]
    if any("Lenh cai nay da het han" in d for d in dong):
        return "Lệnh cài đã hết hạn. Lấy lệnh mới ở tisaagent.com rồi làm lại."
    return ""


# ================================================================ một lượt cài
def _dat(**k) -> None:
    with _khoa:
        if "phan_tram" in k:
            k["phan_tram"] = max(int(k["phan_tram"]), int(_viec.get("phan_tram") or 0))
        _viec.update(k)


def _nghi(giay: float) -> None:
    if _huy.wait(giay):
        raise LoiVps("Đã dừng.", "huy")


def xet_may(b: dict) -> None:
    """VPS có dùng được không. Nói rõ phải bấm gì ở trang nhà cung cấp."""
    ten = b.get("TEN") or "hệ điều hành khác"
    if not b.get("APT") or not re.search(r"ubuntu|debian", (b.get("HE", "") + " " + b.get("GIONG", "")).lower()):
        raise LoiVps(f"VPS đang chạy {ten}, TISA Agent cần Ubuntu 24.04. Ở trang quản lý VPS bấm Cài lại hệ điều hành, chọn Ubuntu 24, chờ vài phút rồi bấm Thử lại.", "he_dieu_hanh")
    if not b.get("DICH_VU"):
        raise LoiVps("Gói này không phải VPS đầy đủ nên TISA Agent không tự bật lại được. Chọn gói VPS (KVM), không chọn Container.", "he_dieu_hanh")
    ram, trong = int(b.get("RAM") or 0), int(b.get("TRONG") or 0)
    if ram and ram < NHO:
        raise LoiVps(f"VPS có {ram / 1024:.1f} GB RAM, TISA Agent cần từ 2 GB, nên dùng 4 GB trở lên. Nâng gói ở trang quản lý VPS rồi bấm Thử lại.".replace(".", ",", 1), "cau_hinh")
    if trong and trong < 2000:
        raise LoiVps(f"VPS chỉ còn {trong} MB trống. Cần ít nhất 8 GB trống.", "cau_hinh")


def _vao_ben(v: Vps, bash: str, cho: int, toi_da: float) -> tuple:
    """Rớt mạng thì tự nối lại, tối đa `toi_da` giây."""
    het, n = time.time() + toi_da, 0
    while True:
        try:
            return v.chay(bash, cho)
        except ConnectionError:
            if time.time() > het:
                raise LoiVps("Mất liên lạc với VPS. Phần cài trên VPS vẫn chạy. Kiểm tra mạng rồi bấm Làm tiếp.", "mat_mang") from None
            n += 1
            _nghi(min(15, 2 * n))


def _lay_lenh(ma: str) -> tuple:
    """(địa chỉ bộ cài, tham số, biến môi trường). Tự dựng từ mã, không chạy chữ người dùng dán."""
    if _he_moi():
        import tisa_tai_khoan
        if not ma:
            raise LoiVps("Cần lệnh cài lấy ở tisaagent.com.", "lenh")
        return tisa_tai_khoan.cau_hinh()["cong"].rstrip("/") + "/vps/" + ma, "", {}
    import tisa_nhieu_may as nm
    import tisa_them_may as tm
    if not nm.dang_bat():
        raise LoiVps("Máy này chưa bật Nhiều máy. Mở trang Nhiều máy, bấm Bật Nhiều máy trước.", "chua_bat")
    tm.tao_loi_moi()
    m = nm._doc(tm.LOI_MOI, {}) or {}
    return tm.nguon_cai() + "/linux/them-may.sh", tm.dong_moi(m), {"TISA_NGUON_CAI": tm.nguon_cai()}


def _lam(v: Vps, cong: int, ma: str, khoa_doi: bool, lam_lai: bool) -> None:
    bd = time.time()
    # 1. dò cổng. VPS vừa thuê phải vài phút mới mở cổng.
    lan = 0
    while True:
        lan += 1
        _dat(gd="do_cong", phan_tram=2, chu="Đang tìm VPS" if lan < 3 else "VPS đang khởi động, TISA Agent đợi rồi tự vào")
        c, kq = do_cong(v.dia_chi, cong)
        if c:
            cong = c
            break
        if time.time() - bd > CHO_VPS_LEN or (cong and lan > 6):
            raise LoiVps(f"Cổng {cong} của VPS không trả lời. Bỏ trống ô Cổng để TISA Agent tự dò." if cong else
                         "VPS chưa trả lời. Xem trang quản lý VPS: trạng thái phải là Đang bật và địa chỉ IP đúng như đã điền."
                         if all(x == "im" for x in kq.values()) else "VPS đang bật nhưng chưa thấy cổng đăng nhập. Tìm số cổng (SSH port) trong email của nơi thuê, điền vào ô Cổng.", "cong")
        _nghi(6)
    v.cong = cong
    so = _doc()
    cu = (so.get("vps") or {}).get("%s:%d" % (v.dia_chi, cong)) or {}
    v.khoa_cu = "" if khoa_doi else cu.get("khoa") or ""
    _dat(gd="vao", phan_tram=4, cong=cong, chu="Đang đăng nhập VPS")
    het = time.time() + 120
    while True:
        try:
            v.vao()
            break
        except ConnectionError:
            if time.time() > het:
                raise LoiVps("VPS cắt kết nối giữa chừng. Đợi vài phút rồi bấm Thử lại.", "mat_mang") from None
            _nghi(6)
    # 2. xem VPS có hợp không
    _dat(gd="kiem", phan_tram=6, chu="Đang xem cấu hình VPS")
    _ma, ra = _vao_ben(v, KIEM, 40, 90)
    b = _bang(ra)
    if "HET" not in b:
        if re.search(r"password.{0,40}(?:expired|change|required)|change your password", ra, re.I):
            raise LoiVps("VPS bắt đổi mật khẩu trong lần đăng nhập đầu. Ở trang quản lý VPS bấm Đổi mật khẩu, rồi điền mật khẩu mới vào đây.", "doi_mat_khau")
        if v.ten != "root" and re.search(r"sudo|sudoers|incorrect password", ra, re.I):
            raise LoiVps(f"Tài khoản {v.ten} không có quyền cài đặt. Dùng tài khoản root.", "mat_khau")
        raise LoiVps("Vào được VPS nhưng VPS không nhận lệnh. Khởi động lại VPS ở trang quản lý rồi bấm Thử lại.", "la")
    so.setdefault("vps", {})["%s:%d" % (v.dia_chi, cong)] = {"khoa": v.khoa, "luc": int(time.time())}
    _ghi(so)
    _dat(he=b.get("TEN") or "", ram=int(b.get("RAM") or 0), o_trong=int(b.get("TRONG") or 0), may=b.get("MAY") or "")
    if b.get("TRONG_NHOM"):
        raise LoiVps("VPS này đã ở trong nhóm rồi, không cần cài nữa.", "da_co")
    # 3. giao việc, hoặc theo tiếp việc đang chạy
    if b.get("DANG_CHAY"):
        _dat(gd="cai", phan_tram=8, chu="VPS đang cài dở, TISA Agent theo dõi tiếp")
    else:
        xet_may(b)
        tiep = b.get("CO_LENH") and not lam_lai and not ma and (_he_moi() or b.get("DA_GHEP"))      # lệnh đã dùng để ghép thì chỉ chạy lại chính nó mới làm tiếp được
        _dat(gd="cai", phan_tram=7, chu="Đang giao việc cho VPS")
        for lan in range(3):
            url, ts, bien = ("", "", {}) if tiep else _lay_lenh(ma)
            _ma, ra = _vao_ben(v, giao_viec(url, ts, bien, tu_dau=lam_lai), 60, 90)
            if "DA_GIAO" in ra:
                break
            _nghi(3)
        else:
            raise LoiVps("VPS chưa nhận việc. Bấm Thử lại.", "la")
    # 4. theo dõi tới khi xong
    tu, im, het = time.time(), 0, time.time() + CHO_CAI
    while True:
        _nghi(NHIP_XEM)
        _ma, ra = _vao_ben(v, THEO, 30, 600)
        b, dong = _bang(ra), sach(ra.split("RA<<", 1)[-1])
        if b.get("MA"):
            if b["MA"] == "0":
                so = _doc()
                so["gan_day"] = {"dia_chi": v.dia_chi, "cong": cong, "may": _viec.get("may") or "", "luc": int(time.time())}
                _ghi(so)
                _dat(gd="xong", phan_tram=100, chu="Xong. TISA Agent đã chạy trên VPS và tự bật lại mỗi khi VPS khởi động.")
                return
            c = cau_loi(dong)
            if "đã ở trong Nhiều máy rồi" in c:
                raise LoiVps("VPS này đã ở trong nhóm rồi, không cần cài nữa.", "da_co")
            raise LoiVps(c or "Cài trên VPS bị dừng giữa chừng.", "het_lenh" if re.search(r"hết hạn|dùng được một lần|Lệnh bị thiếu", c) else "cai")
        im = 0 if b.get("DANG_CHAY") else im + 1
        if im > 4:
            raise LoiVps("VPS dừng cài giữa chừng (có thể vừa khởi động lại). Bấm Làm tiếp, phần đã cài được giữ.", "cai")
        if time.time() > het:
            raise LoiVps("Cài lâu hơn bình thường. VPS vẫn đang chạy, bấm Làm tiếp để xem tiếp.", "lau")
        pt, chu = tien_do(dong, b.get("TIEN") or "", time.time() - tu)
        _dat(phan_tram=pt, chu=chu)


def bat_dau(dia_chi: str, cong="", ten: str = "", mat_khau: str = "", lenh: str = "", khoa_doi: bool = False, lam_lai: bool = False) -> dict:
    ip, c2, t2 = tach_dia_chi(dia_chi)
    cong = str(cong or "").strip()
    if cong and not cong.isdigit():
        raise LoiVps("Ô Cổng chỉ điền số.", "cong")
    cong = int(cong or 0) or c2
    if cong and not 0 < cong < 65536:
        raise LoiVps("Số cổng chưa đúng.", "cong")
    ten = (ten or t2 or "root").strip()
    if not re.fullmatch(r"[a-z_][\w.-]{0,31}", ten):
        raise LoiVps("Tên đăng nhập chưa đúng. Phần lớn VPS dùng root.", "mat_khau")
    if not mat_khau or len(mat_khau) > 300 or re.search(r"[\r\n\0]", mat_khau):
        raise LoiVps("Điền mật khẩu root của VPS.", "mat_khau")
    ma = ma_cai(lenh)
    if _he_moi():
        if lenh and not ma:
            raise LoiVps("Dòng lệnh chưa đúng. Lấy lại ở tisaagent.com, mục Máy, chọn VPS chạy 24/7.", "lenh")
        with _khoa:
            ma = ma or (_xin.get("ma") or "")
    else:
        ma = ""
    with _khoa:
        if _viec.get("dang_chay"):
            raise LoiVps("Đang cài một VPS rồi, chờ xong đã.", "ban")
        _viec.clear()
        _viec.update(dang_chay=True, gd="do_cong", phan_tram=1, chu="Đang tìm VPS", loi="", ma_loi="", dia_chi=ip, cong=cong, luc=int(time.time()))
        _huy.clear()
    v = Vps(ip, cong, ten, mat_khau)

    def chay():
        try:
            thu_vien(lambda chu: _dat(chu=chu))
            _lam(v, cong, ma, khoa_doi, lam_lai)
            if ma:
                _xin.clear()                      # mã đã dùng
        except LoiVps as e:
            _dat(gd="loi", loi=str(e), ma_loi=e.ma)
        except Exception as e:  # noqa: BLE001 - chỉ ghi tên lỗi: chữ của lỗi lạ có thể kèm dữ liệu đăng nhập
            print(f"[tisa_cai_vps] lỗi lạ: {type(e).__name__}", file=sys.stderr)
            loi = str(e) if type(e).__name__ in ("LoiTram", "LoiCong", "ValueError") else ""
            _dat(gd="loi", loi=(loi[:300] or "TISA Agent gặp lỗi khi cài VPS. Bấm Thử lại."), ma_loi="la")
        finally:
            v.dong()
            _dat(dang_chay=False)
    threading.Thread(target=chay, name="tisa-cai-vps", daemon=True).start()
    return tinh_trang()


def huy() -> dict:
    """Thôi theo dõi. Bộ cài đã giao cho VPS thì VPS vẫn làm nốt."""
    _huy.set()
    return tinh_trang()


def _may_chinh(t: dict) -> str:
    """Mã máy đang nhận khách, theo tình trạng của Nhiều máy."""
    x = (t.get("vai") or {}).get("cong")
    return str((x.get("may_id") if isinstance(x, dict) else x) or "")


def tinh_trang() -> dict:
    with _khoa:
        v, co_ma = dict(_viec), bool(_xin.get("ma")) and _xin.get("het", 0) > time.time()
    ra = {"ok": True, "he": 2 if _he_moi() else 1, "viec": v, "gan_day": _doc().get("gan_day") or {}, "co_lenh": co_ma}
    if ra["he"] == 2:
        try:
            import tisa_tai_khoan as tk
            d = tk.doc()
            ra.update(san=bool(d.get("khoa")), cong=tk.cau_hinh()["cong"])
        except Exception:  # noqa: BLE001
            ra.update(san=False, cong="https://tisaagent.com")
    else:
        try:
            import tisa_nhieu_may as nm
            ra["san"] = nm.dang_bat()
            t = nm.tinh_trang() if ra["san"] else {}
            k = t.get("kich_hoat") or {}
            ra.update(so_may=len(t.get("may") or []), toi_da=k.get("toi_da") or 0)
            ten = str((ra["gan_day"] or {}).get("may") or "").lower()
            ds = [m for m in t.get("may") or [] if m.get("he") == "linux" and m.get("id") != t.get("may_id")]
            m = next((m for m in ds if ten and ten in str(m.get("ten") or "").lower()), ds[-1] if ds else None)
            if m:
                ra["vps"] = {"id": m.get("id"), "ten": m.get("ten"), "dang_bat": bool(m.get("dang_bat")), "chinh": bool(m.get("id")) and _may_chinh(t) == m.get("id"),
                             "dang_nhan": str(m.get("ban") or "").startswith("Đang")}
            if not ra["san"]:                                  # bật Nhiều máy ngay trong trang này, khỏi đi vòng
                t = nm.tinh_trang()
                ra.update(bat_may=t.get("bat_may") or {}, dang_ghep=(t.get("nhan") or {}).get("gd") in ("cho_goi", "khoi_dong_lai"))
        except Exception:  # noqa: BLE001
            ra["san"] = False
    return ra


# ================================================================ gắn AI ngay trên VPS (V6.21, cho bản Nhiều máy)
def tinh_trang_ai() -> dict:
    """Trang /tisa-cai-vps/ai: VPS đang trả lời bằng AI nào, đã là máy chính chưa."""
    import tisa_gan_ai as ga
    ra = {"ok": True, "vps": ga.la_vps(), "ai": ga.dang_dung(), "nhieu_may": False, "chinh": False, "ten_may": ""}
    try:
        import tisa_nhieu_may as nm
        t = nm.tinh_trang() if nm.dang_bat() else {}
        ra.update(nhieu_may=bool(t), chinh=bool(t) and _may_chinh(t) == t.get("may_id"), ten_may=t.get("ten_may") or "", cho_doi=bool(t.get("cho_doi")))
    except Exception:  # noqa: BLE001 - bản không có Nhiều máy vẫn gắn AI được
        pass
    return ra


def viec_ai(viec: str, b: dict) -> dict:
    import tisa_gan_ai as ga
    c = lambda ten, dai: str(b.get(ten) or "")[:dai]          # noqa: E731
    lam = {"goi-mo": lambda: ga.goi_mo(c("hang", 10)), "goi-dang": ga.goi_dang, "goi-xem": lambda: ga.goi_xem(c("hang", 10)), "goi-ma": lambda: ga.goi_ma(c("hang", 10), c("ma", 400)),
           "goi-xong": lambda: ga.goi_xong(c("hang", 10), c("muc", 12)), "khoa": lambda: ga.gan(c("hang", 10), c("khoa", 400), c("muc", 12))}.get(viec)
    if not lam:
        raise ValueError("Không có việc này.")
    return lam()


# ================================================================ lệnh cài của tisaagent.com (hệ mới)
def xin_lenh(cong_may: int) -> dict:
    """Mở tisaagent.com lấy lệnh cài VPS. Trang đó hỏi lại mật khẩu tài khoản, xong thì trả mã về đúng máy này kèm số xác nhận `n`."""
    import tisa_tai_khoan as tk
    n = secrets.token_hex(12)
    with _khoa:
        _xin.clear()
        _xin.update(n=n, het=time.time() + HAN_XIN)
    return {"ok": True, "link": "%s/tai-khoan?vps=%s.%d#may" % (tk.cau_hinh()["cong"].rstrip("/"), n, int(cong_may or 7777))}


def nhan_lenh(n: str, ma: str) -> bool:
    """Đường này mở công khai trên chính máy này, nên chỉ nhận khi `n` đúng là số máy vừa phát ra: trang lạ không nhét được mã của họ vào."""
    ma = ma_cai(ma)
    with _khoa:
        if not ma or not _xin.get("n") or _xin.get("het", 0) < time.time() or not secrets.compare_digest(str(_xin["n"]), str(n or "")):
            return False
        _xin.update(n="", ma=ma, het=time.time() + 23 * 3600)
    return True


VE = """<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lệnh cài VPS</title>
<body style="font:17px/1.6 system-ui;margin:0;display:grid;place-items:center;min-height:100vh;background:#f5f8ff;color:#172033"><main style="max-width:460px;padding:24px;text-align:center">
<h1 id="h" style="font-size:24px">Đang nhận lệnh cài...</h1><p id="p"></p><a id="a" href="/tisa-cai-vps/" style="color:#6d28d9;font-weight:700">Mở trang Cài VPS</a></main><script>
(function(){var m=location.hash.slice(1).split("."),h=document.getElementById("h"),p=document.getElementById("p");history.replaceState(null,"",location.pathname);
fetch("/tisa-cai-vps/nhan",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({n:m[0]||"",ma:m[1]||""})}).then(function(r){return r.json()}).then(function(j){
h.textContent=j.ok?"Đã nhận lệnh cài":"Chưa nhận được lệnh cài";p.textContent=j.ok?"Quay lại cửa sổ TISA Agent, máy đang tự cài tiếp. Đóng thẻ này được rồi.":"Quay lại trang Cài VPS trong TISA Agent, bấm Cài VPS giúp tôi lần nữa."}).catch(function(){h.textContent="Chưa nhận được lệnh cài"})})();
</script></body></html>"""


# ================================================================ đường dẫn
def gan(app, chu=None, tai_may=None) -> None:
    import asyncio

    from fastapi import Request
    from fastapi.responses import HTMLResponse, JSONResponse, RedirectResponse
    globals()["Request"] = Request                 # `from __future__ import annotations` làm FastAPI tìm tên này ở cấp tệp
    chu = chu or (lambda r: True)
    tai_may = tai_may or (lambda r: False)

    def loi(e, ma=400):
        return JSONResponse({"ok": False, "loi": str(e), "ma_loi": getattr(e, "ma", "")}, status_code=ma)

    def duoc(request) -> bool:
        return chu(request) and not request.scope.get("tisa_nv")

    async def than(request) -> dict:
        # Bắt buộc JSON: trang web lạ không gửi được kiểu này sang máy người dùng mà không bị trình duyệt hỏi trước.
        if "application/json" not in (request.headers.get("content-type") or ""):
            return {}
        try:
            b = await request.json()
            return b if isinstance(b, dict) else {}
        except Exception:  # noqa: BLE001
            return {}

    def cung_goc(request) -> bool:
        o = request.headers.get("origin")
        return not o or re.sub(r"^https?://", "", o) == (request.headers.get("x-forwarded-host") or request.headers.get("host") or "")

    def kin(request) -> bool:
        """Mật khẩu VPS chỉ đi trên đường kín: ngay trên máy này, hoặc qua https."""
        return tai_may(request) or "https" in (request.headers.get("x-forwarded-proto") or "", request.url.scheme)

    @app.get("/tisa-cai-vps/")
    async def _cv_trang(request: Request):
        try:
            return HTMLResponse((ROOT / "dashboard" / "tisa-cai-vps.html").read_text(encoding="utf-8"), headers={"cache-control": "no-cache"})
        except OSError:
            return HTMLResponse("Thiếu trang", status_code=500)

    @app.get("/tisa-cai-vps/api/tinh-trang")
    async def _cv_tt(request: Request):
        if not duoc(request):
            return loi("Chỉ chủ máy dùng được phần này.", 403)
        return JSONResponse(await asyncio.to_thread(tinh_trang), headers={"cache-control": "no-store"})

    @app.post("/tisa-cai-vps/api/{viec}")
    async def _cv_viec(viec: str, request: Request):
        if not cung_goc(request) or not duoc(request):
            return loi("Chỉ chủ máy dùng được phần này.", 403)
        b = await than(request)
        try:
            if viec == "cai":
                if not kin(request):
                    return loi("Trang này đang mở qua đường không khóa. Mở TISA Agent ngay trên máy tính rồi làm lại.", 403)
                return JSONResponse(await asyncio.to_thread(bat_dau, str(b.get("dia_chi") or "")[:300], str(b.get("cong") or "")[:6], str(b.get("ten") or "")[:40],
                                                            str(b.get("mat_khau") or ""), str(b.get("lenh") or "")[:600], bool(b.get("khoa_doi")), bool(b.get("lam_lai"))))
            if viec == "huy":
                return JSONResponse(await asyncio.to_thread(huy))
            if viec == "xin-lenh" and _he_moi():
                return JSONResponse(await asyncio.to_thread(xin_lenh, request.url.port or 7777))
        except (LoiVps, ValueError) as e:
            return loi(e)
        return loi("Không có việc này.", 404)

    @app.get("/tisa-cai-vps/ai")
    async def _cv_ai(request: Request):
        if _he_moi():                                          # hệ tisaagent.com đã có màn này ở trang Tài khoản
            return RedirectResponse("/tisa-tai-khoan/?ai=1", status_code=302)
        try:
            return HTMLResponse((ROOT / "dashboard" / "tisa-gan-ai.html").read_text(encoding="utf-8"), headers={"cache-control": "no-cache"})
        except OSError:
            return HTMLResponse("Thiếu trang", status_code=500)

    @app.get("/tisa-cai-vps/ai/tinh-trang")
    async def _cv_ai_tt(request: Request):
        if not duoc(request):
            return loi("Chỉ chủ máy dùng được phần này.", 403)
        return JSONResponse(await asyncio.to_thread(tinh_trang_ai), headers={"cache-control": "no-store"})

    @app.post("/tisa-cai-vps/ai/{viec}")
    async def _cv_ai_viec(viec: str, request: Request):
        if not cung_goc(request) or not duoc(request):
            return loi("Chỉ chủ máy dùng được phần này.", 403)
        if not kin(request):                                   # khóa API, mã đăng nhập chỉ đi trên đường kín
            return loi("Trang này đang mở qua đường không khóa. Mở VPS bằng nút Mở VPS rồi làm lại.", 403)
        import tisa_tai_khoan as tk
        try:
            return JSONResponse(await asyncio.to_thread(viec_ai, viec, await than(request)), headers={"cache-control": "no-store"})
        except (tk.LoiCong, ValueError) as e:
            return loi(e)

    @app.get("/tisa-cai-vps/ve")
    async def _cv_ve(request: Request):
        return HTMLResponse(VE, headers={"cache-control": "no-store", "referrer-policy": "no-referrer"})

    @app.post("/tisa-cai-vps/nhan")
    async def _cv_nhan(request: Request):
        if not cung_goc(request) or not tai_may(request):
            return loi("Chỉ dùng ngay trên máy này.", 403)
        b = await than(request)
        return JSONResponse({"ok": nhan_lenh(str(b.get("n") or "")[:40], str(b.get("ma") or "")[:60])})
