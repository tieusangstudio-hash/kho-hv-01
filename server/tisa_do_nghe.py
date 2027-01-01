# -*- coding: utf-8 -*-
"""Đồ nghề của VPS (V6.34): máy chủ Linux tự có đủ công cụ để làm việc, người dùng không phải gõ lệnh nào.

Trên VPS, TISA Agent chạy bằng tài khoản thường, không có quyền quản trị. Trước V6.34 thiếu thư viện cho trình duyệt thì khung Trình duyệt bảo người dùng
dán một lệnh vào cửa sổ dòng lệnh. Nay TISA Agent lấy đúng các gói đó từ kho của hệ điều hành về một thư mục RIÊNG (`STATE_DIR/do-nghe`), không đụng vào hệ
thống nên không cần mật khẩu: apt tải và tự kiểm chữ ký, dpkg-deb bung ra, rồi trình duyệt được chỉ sang đó qua LD_LIBRARY_PATH.

Thứ tự cài, cái nhẹ và cần ngay đi trước, cái nặng sau cùng, chạy ngầm trong lúc người dùng đã vào làm việc được:
  thư viện và phông chữ -> trình duyệt ngầm -> bộ dựng và xuất video -> tìm khuôn mặt -> bộ nghe lời nói làm phụ đề (khoảng 1 GB) -> bộ edit video tự động
  (V6.44, đồ hoạ động Remotion, khoảng 1 GB, xem tisa_bo_edit.py) -> giọng đọc Việt.
VPS yếu hoặc ổ sắp đầy thì bỏ qua món nặng và ghi rõ lý do. Chỉ chạy trên máy chủ Linux không màn hình; máy Mac, Windows không đổi gì.

Chạy tay trên VPS khi cần soi lỗi, bằng tài khoản của dịch vụ: python tisa_do_nghe.py
"""
from __future__ import annotations

import json
import os
import platform
import re
import shutil
import subprocess
import sys
import sysconfig
import threading
import time
from pathlib import Path
from typing import Callable, Dict, List, Optional

from fastapi import Request

from config import STATE_DIR

GOC = STATE_DIR / "do-nghe"
KHO = GOC / "goc"                      # các gói đã bung, cấu trúc như gốc hệ thống
SO = GOC / "so.json"                   # món nào đã từng cài xong, lần lỗi gần nhất
PHONG = GOC / "fonts.conf"
GOI_THU_VIEN = ("libnss3 libnspr4 libdbus-1-3 libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 libpango-1.0-0 libcairo2 libx11-6 libxcb1 "
                "libxext6 libatk1.0-0 libatk-bridge2.0-0 libatspi2.0-0 libcups2 libdrm2 libasound2 libglib2.0-0 libexpat1").split()
GOI_PHONG = "fonts-liberation fonts-noto-core fonts-noto-color-emoji".split()
# Lõi của hệ điều hành: luôn dùng bản của máy, không bao giờ lấy bản bung riêng đè lên.
KHONG_BUNG = re.compile(r"^(libc6|libc-bin|libstdc\+\+6|libgcc-s1|gcc-\d+-base|base-files|dpkg|libcrypt1)_")
MON = [  # id, tên, dùng để
    ("thu_vien", "Thư viện cho trình duyệt", "Để trình duyệt ngầm bật lên được"),
    ("phong", "Phông chữ tiếng Việt", "Trang web và ảnh chụp không bị ô vuông"),
    ("trinh_duyet", "Trình duyệt ngầm", "Mở web, đăng nhập, đăng bài"),
    ("dung_phim", "Bộ dựng và xuất video", "Cắt ghép, xuất video, tải video từ link"),
    ("mat", "Tìm khuôn mặt trong video", "Chữ và hình không che mặt"),
    ("nghe", "Nghe lời nói làm phụ đề", "Tự làm phụ đề ngay trên VPS"),
    ("edit", "Bộ edit video tự động", "Cắt khoảng lặng, phụ đề bám lời, đồ hoạ động"),
    ("giong", "Giọng đọc tiếng Việt", "Lồng tiếng video, cộng sự nói chuyện"),
]
NGHE_RAM, NGHE_O, NHE_O = 3.3, 5.0, 1.5      # GB: máy "4 GB" thật ra báo khoảng 3,8
_khoa = threading.Lock()
_tt: Dict[str, object] = {"dang": False, "mon": "", "ep": False, "loi": {}, "bo_qua": {}}


# ---------------------------------------------------------------- máy này là gì
def la_may_chu() -> bool:
    """Máy chủ Linux không màn hình (VPS, Docker). Máy cá nhân để nguyên cách cũ: chủ máy tự bấm cài."""
    return sys.platform.startswith("linux") and not (os.getenv("DISPLAY") or os.getenv("WAYLAND_DISPLAY"))


def _ram() -> float:
    """GB. Docker đặt giới hạn thấp hơn máy thật thì tính theo giới hạn đó."""
    try:
        with open("/proc/meminfo", encoding="utf-8") as f:
            co = int(re.search(r"MemTotal:\s*(\d+)", f.read()).group(1)) / 1024 ** 2
    except (OSError, AttributeError, ValueError):
        return 0.0
    for t in ("/sys/fs/cgroup/memory.max", "/sys/fs/cgroup/memory/memory.limit_in_bytes"):
        try:
            co = min(co, int(Path(t).read_text().strip()) / 1024 ** 3)
        except (OSError, ValueError):
            pass
    return co


def _o_trong() -> float:
    try:
        return shutil.disk_usage(STATE_DIR).free / 1024 ** 3
    except OSError:
        return 0.0


def _doc_so() -> dict:
    try:
        d = json.loads(SO.read_text(encoding="utf-8"))
        return d if isinstance(d, dict) else {}
    except (OSError, ValueError):
        return {}


def _ghi_so(**doi) -> None:
    try:
        GOC.mkdir(parents=True, exist_ok=True)
        tam = SO.with_suffix(".tam")
        tam.write_text(json.dumps({**_doc_so(), **doi}, ensure_ascii=False), encoding="utf-8")
        os.replace(tam, SO)
    except OSError:
        pass


# ---------------------------------------------------------------- thư viện và phông chữ, không cần quyền quản trị
def _thu_muc_lib() -> List[str]:
    ra = []
    for g in (KHO / "usr" / "lib", KHO / "lib"):
        ra += [str(p) for p in sorted(g.glob("*-linux-gnu*")) if p.is_dir()]
    # ffmpeg của hệ điều hành cần thêm mấy thư viện nằm ở thư mục con (bình thường lệnh cài của hệ thống mới nối ra ngoài)
    return ra + [str(Path(p) / c) for p in ra for c in ("pulseaudio", "blas", "lapack") if (Path(p) / c).is_dir()]


def dung_kho() -> None:
    """Chỉ các chương trình con (trình duyệt, Playwright, Remotion) sang thư viện và phông chữ đã bung. Gọi lúc khởi động và ngay sau khi bung xong.
    Kho chỉ có gói mà máy đang thiếu nên không đè lên gói nào của hệ thống; chính tiến trình TISA Agent không bị ảnh hưởng."""
    libs = _thu_muc_lib()
    if libs:
        cu = [x for x in os.environ.get("LD_LIBRARY_PATH", "").split(":") if x and x not in libs]
        os.environ["LD_LIBRARY_PATH"] = ":".join(libs + cu)
    if (KHO / "usr" / "share" / "fonts").is_dir():
        goc = "/etc/fonts/fonts.conf"
        try:
            PHONG.write_text('<?xml version="1.0"?>\n<!DOCTYPE fontconfig SYSTEM "fonts.dtd">\n<fontconfig>\n'
                             + ('<include ignore_missing="yes">%s</include>\n' % goc if os.path.isfile(goc) else '<dir>/usr/share/fonts</dir>\n<dir prefix="xdg">fonts</dir>\n')
                             + "<dir>%s</dir>\n<cachedir>%s</cachedir>\n" % (KHO / "usr" / "share" / "fonts", GOC / "phong-nho")
                             + "".join('<alias><family>%s</family><prefer><family>%s</family><family>Noto Color Emoji</family></prefer></alias>\n' % x
                                       for x in (("sans-serif", "Noto Sans"), ("serif", "Noto Serif"), ("monospace", "Liberation Mono")))
                             + "</fontconfig>\n", encoding="utf-8")
            os.environ.setdefault("FONTCONFIG_FILE", str(PHONG))
        except OSError:
            pass
    b = str(KHO / "usr" / "bin")       # ffmpeg, ffprobe lấy riêng khi hệ thống không có; đứng cuối nên không thay lệnh nào của máy
    if os.path.isfile(os.path.join(b, "ffprobe")) and b not in os.environ.get("PATH", "").split(":"):
        os.environ["PATH"] = os.environ.get("PATH", "") + ":" + b


def _nhe() -> List[str]:
    """Nhường nhân và ổ đĩa cho việc trả lời khách."""
    return (["nice", "-n", "10"] if shutil.which("nice") else []) + (["ionice", "-c", "2", "-n", "7"] if shutil.which("ionice") else [])


def nhe() -> List[str]:
    """Đặt trước lệnh nặng (xuất video, nghe lời nói) để trên VPS nó nhường máy, ô chat vẫn nhanh. Máy cá nhân: rỗng, chạy hết sức như trước."""
    return _nhe() if la_may_chu() else []


def dang_cai() -> bool:
    """VPS đang tự cài công cụ: việc nặng khác của TISA Agent đợi xong hãy chạy, khỏi dồn một lúc."""
    return la_may_chu() and bool(_tt["dang"])


def may_yeu() -> bool:
    """VPS cỡ nhỏ: dưới 6 GB RAM hoặc không quá 2 nhân."""
    return la_may_chu() and (0 < _ram() < 5.5 or (os.cpu_count() or 2) <= 2)


def _goi_con_thieu(goi: List[str]) -> List[str]:
    """Đổi sang đúng tên gói trên máy này (Ubuntu 24.04, Debian 13 thêm đuôi t64), bỏ gói đã cài."""
    ra = []
    for g in goi:
        for ten in (g + "t64", g):
            r = subprocess.run(["dpkg-query", "-W", "-f=${db:Status-Status}", ten], capture_output=True, text=True, timeout=30)
            if r.returncode == 0 and r.stdout.strip() == "installed":
                break
        else:
            ra.append(g)
    return ra


def _apt() -> List[str]:
    """apt dùng danh sách và kho tải riêng trong thư mục của TISA Agent. Trạng thái gói đã cài vẫn đọc của hệ thống (chỉ đọc)."""
    for d in (GOC / "apt" / "lists" / "partial", GOC / "apt" / "cache" / "archives" / "partial"):
        d.mkdir(parents=True, exist_ok=True)
    a = ["-o", "Dir::State::Lists=%s" % (GOC / "apt" / "lists"), "-o", "Dir::Cache=%s" % (GOC / "apt" / "cache"), "-o", "Debug::NoLocking=1",
         "-o", "Acquire::Retries=3", "-o", "Acquire::Languages=none", "-o", "APT::Sandbox::User="]
    return a


def _cai_rieng(goi: List[str]) -> str:
    """Tải các gói còn thiếu rồi bung vào thư mục riêng. Trả "" nếu xong, ngược lại là lý do."""
    if not (shutil.which("apt-get") and shutil.which("dpkg-deb") and shutil.which("dpkg-query")):
        return "Hệ điều hành của VPS không phải Ubuntu hay Debian nên TISA Agent chưa tự lấy thư viện được."
    can = _goi_con_thieu(goi)
    if not can:
        return ""
    if _o_trong() < NHE_O:
        return "Ổ đĩa của VPS còn %.1f GB, cần trống ít nhất %.1f GB." % (_o_trong(), NHE_O)
    a, mt = _apt(), dict(os.environ, DEBIAN_FRONTEND="noninteractive", LC_ALL="C")
    for k in ("LD_LIBRARY_PATH",):
        mt.pop(k, None)
    chay = lambda lenh, giay: subprocess.run(_nhe() + lenh, capture_output=True, text=True, errors="replace", env=mt, stdin=subprocess.DEVNULL, timeout=giay)   # noqa: E731
    try:
        r = chay(["apt-get", *a, "update", "-qq"], 600)        # lệnh dọn của hệ thống chạy sau update có thể kêu thiếu quyền: kệ, miễn có danh sách
        if not any((GOC / "apt" / "lists").glob("*Packages*")):
            return "VPS chưa tải được danh sách gói: " + (r.stderr or r.stdout or "không rõ lý do").strip()[-200:]
        ten = []
        for g in can:
            for t in (g + "t64", g):
                x = chay(["apt-cache", *a, "show", "--no-all-versions", t], 60)
                if x.returncode == 0 and x.stdout.strip():
                    ten.append(t)
                    break
        if not ten:
            return ""
        r = chay(["apt-get", *a, "install", "-y", "-qq", "--download-only", "--no-install-recommends", *ten], 1200)
        kho = GOC / "apt" / "cache" / "archives"
        tep = [p for p in sorted(kho.glob("*.deb")) if not KHONG_BUNG.match(p.name)]
        if r.returncode != 0 or not tep:
            return "VPS chưa tải được thư viện: " + (r.stderr or r.stdout or "không rõ lý do").strip()[-240:]
        KHO.mkdir(parents=True, exist_ok=True)
        for p in tep:
            x = chay(["dpkg-deb", "-x", str(p), str(KHO)], 300)
            if x.returncode != 0:
                return "Gói %s bung lỗi: %s" % (p.name, (x.stderr or "").strip()[-160:])
        (KHO / ".du").write_text("1")                          # dấu bung trọn: tắt máy giữa chừng thì lần sau làm lại
    except (OSError, subprocess.SubprocessError) as e:
        return "VPS chưa tự cài được thư viện (%s)." % type(e).__name__
    finally:
        shutil.rmtree(GOC / "apt", ignore_errors=True)         # bung xong thì bản tải về chỉ tốn chỗ
    dung_kho()
    return ""


def _cai_he_thong() -> bool:
    """TISA Agent đang có quyền quản trị (chạy bằng root hoặc sudo không hỏi mật khẩu): cài thẳng vào hệ thống như bộ cài."""
    import tisa_browser as B
    return B._cai_thu_vien_ngay()      # noqa: SLF001


_khoa_tv = threading.Lock()


def _co_phong() -> bool:
    goc = [Path("/usr/share/fonts"), Path("/usr/local/share/fonts"), KHO / "usr" / "share" / "fonts"]
    co = lambda mau: any(next(g.rglob(mau), None) for g in goc if g.is_dir())      # noqa: E731
    return co("NotoSans-Regular.*") and co("NotoColorEmoji*")


def _thieu_tv() -> str:
    """Tên thư viện trình duyệt còn thiếu. Chưa có trình duyệt để soi thì xét theo tên gói."""
    import tisa_browser as B
    exe = B.tim_chrome()
    if exe:
        return B.thieu_thu_vien(exe)
    try:
        con = [] if (KHO / ".du").exists() else _goi_con_thieu(GOI_THU_VIEN)
    except (OSError, subprocess.SubprocessError):
        return ""
    return ", ".join(con[:6])


def cai_thu_vien(ca_phong: bool = True) -> str:
    """Có đủ thư viện (và phông chữ) cho trình duyệt. Trả "" nếu đã đủ, ngược lại là lý do. Gọi được từ nhiều nơi cùng lúc, người sau đợi người trước."""
    if not la_may_chu():
        return ""
    with _khoa_tv:
        thieu, phong = _thieu_tv(), ca_phong and not _co_phong()
        if not thieu and not phong:
            return ""
        if not _cai_he_thong() or _thieu_tv():
            loi = _cai_rieng((GOI_THU_VIEN if thieu else []) + (GOI_PHONG if phong else []))
            con = _thieu_tv()
            if con:
                return loi or "Đã tải thư viện về nhưng trình duyệt vẫn báo thiếu: %s." % con
            if loi and phong and not _co_phong():
                return loi
        return ""


# ---------------------------------------------------------------- từng món
def _co(mon: str) -> bool:
    try:
        if mon == "thu_vien":
            return not _thieu_tv()
        if mon == "phong":
            return _co_phong()
        if mon == "trinh_duyet":
            import tisa_browser as B
            return not B.thieu_trinh_duyet()
        if mon == "edit":
            import tisa_bo_edit as be
            return be.du()
        import tisa_video as tv
        if mon == "dung_phim":
            return bool(tv.tim_ffmpeg(lam_moi=not tv._ff_cache.get("p"))) and tv._co_goi("yt_dlp") and tv._co_goi("PIL")       # noqa: SLF001
        if mon == "mat":
            return tv._co_mat()        # noqa: SLF001
        if mon == "giong":
            import tisa_giong_viet as gv
            return bool(gv.da_co())
        import local_stt
        return local_stt.installed()
    except Exception as e:  # noqa: BLE001 - soi hỏng thì coi như chưa có, lượt cài sẽ nói rõ lý do
        print("[do nghe] soi %s: %s: %s" % (mon, type(e).__name__, e), file=sys.stderr)
        return False


def _bo_qua(mon: str, ep: bool = False) -> str:
    """Lý do không cài món này trên máy này; "" là cài."""
    if mon == "nghe":
        if not ep and "nghe" in (_doc_so().get("da_co") or []):
            return "Anh/chị đã gỡ bộ này."
        if 0 < _ram() < NGHE_RAM:
            return "VPS có %.0f GB bộ nhớ, bộ nghe cần từ 4 GB. Phụ đề vẫn làm được bằng khoá nghe online." % max(1, round(_ram()))
        if _o_trong() < NGHE_O:
            return "Ổ đĩa còn %.0f GB, bộ nghe cần trống ít nhất %.0f GB." % (_o_trong(), NGHE_O)
    if mon == "edit":
        import tisa_bo_edit as be
        if 0 < _ram() < be.RAM:
            return "VPS có %.0f GB bộ nhớ, bộ edit có đồ hoạ cần từ 4 GB. Cắt ghép và phụ đề thường vẫn làm được." % max(1, round(_ram()))
        if _o_trong() < be.O_TRONG:
            return "Ổ đĩa còn %.0f GB, bộ edit cần trống ít nhất %.0f GB." % (_o_trong(), be.O_TRONG + .5)
    if mon == "giong":
        import tisa_giong_viet as gv
        if os.getenv("TISA_SKIP_GIONG_VIET") or (gv.DA_GO.exists() and not ep):
            return "Anh/chị đã gỡ bộ giọng này."
        return gv._khong_hop()         # noqa: SLF001
    if mon in ("thu_vien", "trinh_duyet"):
        import optional_tools as OT
        if os.getenv(OT.ENV_SKIP):
            return "Máy này đã tắt việc tự tải trình duyệt."
        if OT.REMOVED_MARKER.exists() and not ep:
            return "Anh/chị đã gỡ trình duyệt ngầm."
    if mon in ("dung_phim", "mat") and not os.access(sysconfig.get_paths()["purelib"], os.W_OK):
        return "Bản Docker không cho cài thêm vào bên trong."
    return ""


def _doi_cong_cu(ma: str, giay: float) -> str:
    """Tải một công cụ qua optional_tools (dùng chung tiến độ với nút Cài ở trang Công cụ) và đợi xong."""
    import asyncio
    import optional_tools as OT
    if not (OT._viec.get(ma) or {}).get("dang_chay"):      # noqa: SLF001
        if ma == "browser":
            OT.REMOVED_MARKER.unlink(missing_ok=True)
        asyncio.run(OT._chay_tai(ma))                      # noqa: SLF001
    t0 = time.time()
    while (OT._viec.get(ma) or {}).get("dang_chay") and time.time() - t0 < giay:      # noqa: SLF001
        time.sleep(1)
    return str((OT._viec.get(ma) or {}).get("loi") or "")  # noqa: SLF001


def _cai(mon: str) -> str:
    if mon in ("thu_vien", "phong"):
        return cai_thu_vien()
    if mon == "trinh_duyet":
        return _doi_cong_cu("browser", 1800)
    if mon == "nghe":
        return _doi_cong_cu("local_ear", 3600)
    if mon == "edit":
        import tisa_bo_edit as be
        return be.cai(_nhe())
    if mon == "giong":
        import tisa_giong_viet as gv
        gv.bat_dau()                   # đang tải sẵn (bộ giọng tự tải lúc khởi động) thì chỉ đợi
        t0 = time.time()
        while gv._viec["dang_tai"] and time.time() - t0 < 3 * 3600:      # noqa: SLF001
            time.sleep(2)
        return str(gv._viec["loi"] or "")                                # noqa: SLF001
    import tisa_video as tv
    goi = ["opencv-python-headless>=4.10,<5"] if mon == "mat" else \
        [g for g, co in (("imageio-ffmpeg", tv.tim_ffmpeg(lam_moi=True)), ("yt-dlp", tv._co_goi("yt_dlp")), ("pillow", tv._co_goi("PIL"))) if not co]   # noqa: SLF001
    loi = tv._pip(goi, _nhe()) if goi else ""              # noqa: SLF001
    if mon == "dung_phim":
        tv.tim_ffmpeg(lam_moi=True)
    return loi


# ---------------------------------------------------------------- chạy ngầm
def _lam(ds: List[str], ep: bool = False, bao: Optional[Callable[[str], None]] = None) -> bool:
    """Cài lần lượt các món còn thiếu. `ep`: người dùng bấm nút, cài cả món họ từng gỡ. Trả True nếu không món nào lỗi."""
    doi_td = False
    for mon in ds:
        if _co(mon):
            _xong(mon)
            if mon == "edit":          # bản cập nhật vừa chép thêm bản sao kỹ năng: nối thư viện sang
                import tisa_bo_edit
                tisa_bo_edit.noi_ban_sao()
            continue
        ly_do = _bo_qua(mon, ep)
        if ly_do:
            _tt["bo_qua"][mon] = ly_do
            _tt["loi"].pop(mon, None)
            continue
        _tt["bo_qua"].pop(mon, None)
        _tt["mon"] = mon
        if bao:
            bao("Đang cài: " + next(t for i, t, _d in MON if i == mon))
        try:
            loi = _cai(mon)
        except Exception as e:  # noqa: BLE001 - một món hỏng không được chặn các món sau
            loi = "%s: %s" % (type(e).__name__, e)
        if _co(mon):
            _xong(mon)
            doi_td = doi_td or mon in ("thu_vien", "trinh_duyet")
        else:
            _tt["loi"][mon] = (loi or "Cài xong nhưng chưa dùng được.")[-300:]
            print("[do nghe] %s chưa xong: %s" % (mon, _tt["loi"][mon]), file=sys.stderr)
    _tt["mon"] = ""
    if doi_td:
        _bao_trinh_duyet()
    return not _tt["loi"]


def _xong(mon: str) -> None:
    _nho["co"][mon] = True             # bảng tiến độ đổi sang "đã có" ngay, khỏi đợi lần soi sau
    _nho["vua"][mon] = time.time()
    if _tt["mon"] == mon:
        _tt["mon"] = ""
    _tt["loi"].pop(mon, None)
    _tt["bo_qua"].pop(mon, None)
    da = _doc_so().get("da_co") or []
    if mon not in da:
        _ghi_so(da_co=da + [mon])


def _bao_trinh_duyet() -> None:
    """Trình duyệt vừa dùng được: kết nối điều khiển trình duyệt đã mở trước đó phải mở lại để thấy."""
    try:
        import routes.tools as T
        if T._DEPS:                    # noqa: SLF001
            T._DEPS.lam_moi_hub()      # noqa: SLF001
    except Exception as e:  # noqa: BLE001
        print("[do nghe] làm mới kết nối trình duyệt: %s" % type(e).__name__, file=sys.stderr)


def bat_dau(cho: float = 0) -> bool:
    """Cài ngầm. Đang cài thì thôi. Hỏng (mạng chập chờn, VPS mới còn đang tự cập nhật) thì tự thử lại, thưa dần."""
    if not la_may_chu():
        return False
    with _khoa:
        if _tt["dang"]:
            return False
        _tt["dang"] = True
        _hen.clear()

    def chay():
        nghi = 300.0
        try:
            _hen.wait(cho)
            while True:
                _hen.clear()
                lan_ep, _tt["ep"] = _tt["ep"], False
                xong = _lam([m[0] for m in MON], bool(lan_ep))
                if _tt["ep"]:          # bấm nút trong lúc đang cài: làm thêm một lượt cho cả món từng gỡ
                    continue
                if xong:
                    break
                _tt["nghi"] = True
                _hen.wait(nghi)
                _tt["nghi"] = False
                nghi = min(nghi * 2, 6 * 3600)
        finally:
            _tt.update(dang=False, mon="", nghi=False)
    threading.Thread(target=chay, name="tisa-do-nghe", daemon=True).start()
    return True


_hen = threading.Event()               # đánh thức lượt đang đợi


def yeu_cau() -> bool:
    """Người dùng bấm nút cài giúp (ở tisaagent.com hoặc trong TISA Agent): làm ngay, kể cả món họ từng gỡ."""
    if not la_may_chu():
        return False
    _tt["ep"] = True
    if not bat_dau():
        _hen.set()                     # đang chạy, hoặc đang đợi tới lượt thử lại
    return True


_nho = {"luc": 0.0, "co": {}, "vua": {}}


def trang_thai(moi: bool = False) -> dict:
    """Từng món: co, dang, cho, loi, bo_qua. Nhớ 20 giây vì nhịp báo và trang đều hỏi."""
    if not la_may_chu():
        return {"may_chu": False, "ds": [], "du": True, "dang": False, "phan_tram": 100}
    if moi or time.time() - _nho["luc"] > 20:
        luc = time.time()
        co = {m[0]: _co(m[0]) for m in MON}
        co.update({m: True for m, t in _nho["vua"].items() if t >= luc})       # món vừa xong ngay giữa lúc đang soi
        _nho.update(co=co, luc=luc)
    ds = []
    for i, ten, d in MON:
        t = "dang" if _tt["mon"] == i else "co" if _nho["co"].get(i) else "loi" if i in _tt["loi"] else "bo_qua" if i in _tt["bo_qua"] or _bo_qua(i) else "cho"
        ds.append({"id": i, "ten": ten, "dung_de": d, "tt": t, "ly_do": str(_tt["loi"].get(i) or "") if t == "loi" else str(_tt["bo_qua"].get(i) or _bo_qua(i)) if t == "bo_qua" else ""})
    can = [x for x in ds if x["tt"] != "bo_qua"]
    xong = sum(1 for x in can if x["tt"] == "co")
    return {"may_chu": True, "ds": ds, "du": xong == len(can), "dang": bool(_tt["dang"] and not _tt.get("nghi")), "phan_tram": round(100 * xong / max(1, len(can)))}


def tom_tat() -> Optional[dict]:
    """Bản gọn gửi kèm nhịp báo về tisaagent.com: chỉ mã món và lý do, không có đường dẫn hay dữ liệu nào của người dùng."""
    if not la_may_chu():
        return None
    t = trang_thai()
    return {"dang": t["dang"], "ds": [[x["id"], x["tt"], re.sub(r"/\S+", "…", x["ly_do"])[:160]] for x in t["ds"]]}


def gan(app, chu) -> None:
    from fastapi.responses import JSONResponse
    dung_kho()

    @app.on_event("startup")
    async def _khoi_dong():
        if not os.getenv("TISA_SKIP_DO_NGHE"):
            # VPS vừa cài xong thì bắt đầu sớm; những lần khởi động sau đợi TISA Agent chạy êm đã.
            bat_dau(float(os.getenv("TISA_DO_NGHE_CHO") or (65 if SO.exists() else 20)))

    @app.get("/do-nghe")
    def _xem(request: Request):
        if not chu(request):
            return JSONResponse({"ok": False, "error": "Chỉ chủ máy xem được."}, status_code=403)
        return {"ok": True, **trang_thai()}

    @app.post("/do-nghe/cai")
    def _bam(request: Request):
        if not chu(request):
            return JSONResponse({"ok": False, "error": "Chỉ chủ máy bấm được."}, status_code=403)
        return {"ok": yeu_cau(), **trang_thai()}


def _dong_lenh(chon: List[str]) -> int:
    """Cài ngay trong cửa sổ dòng lệnh và nói từng món. Không kể tên món nào thì làm hết."""
    if not la_may_chu():
        print("Chỉ dùng trên VPS chạy Linux.")
        return 0
    dung_kho()
    _lam([m[0] for m in MON if not chon or m[0] in chon], False, lambda c: print(c, flush=True))
    for x in trang_thai(True)["ds"]:
        print("%-9s %-32s %s" % (x["tt"], x["ten"], x["ly_do"]), flush=True)
    return 1 if _tt["loi"] else 0


if __name__ == "__main__":
    sys.exit(_dong_lenh(sys.argv[1:]))
