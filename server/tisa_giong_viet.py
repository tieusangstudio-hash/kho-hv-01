"""tisa_giong_viet.py - bộ giọng Việt chạy ngay trên máy, mỗi cộng sự một giọng (31/12/2026).

Chủ: "mỗi nhân sự trả lời bằng một giọng khác nhau, tự nhiên, không bị robot, nhiều học viên không có gói ChatGPT", rồi: "tự xếp mỗi cộng
sự một giọng theo giới tính nam nữ, nhìn cái tên; người dùng chọn một trong hai: cố định một giọng, hoặc tự đổi theo từng cộng sự".

Ba phần:
  1. Bộ giọng: VieNeu-TTS v3 Turbo (Apache-2.0), 25 giọng Bắc Trung Nam. Máy tự tải ngầm sau khi cập nhật (dưới 700 MB), chạy ở tiến
     trình riêng (giong_viet/worker.py), không cần khoá, không tốn tiền, không cần mạng khi đọc. Mười phút không ai nghe thì tự tắt.
  2. Chia giọng: tisa_ten_gioi đoán nam nữ theo tên; đội có sẵn thì máy nào cũng cùng một giọng; cộng sự khác nhận giọng ít người dùng
     nhất cùng giới. Chia xong thì giữ, thêm cộng sự mới không làm người cũ đổi giọng. Người dùng đổi tay được từng người.
  3. quyet(): câu này đọc bằng gì. Máy chưa tải xong, máy yếu, hay câu tiếng Anh thì về giọng miễn phí của Microsoft, ĐÚNG GIỚI.

Cài đặt (settings.voice): giong_kieu "cong_su" (mặc định, mỗi cộng sự một giọng) | "co_dinh" (một giọng cho tất cả);
tts_provider "viet" + viet_voice = giọng chính là một trong 25 giọng này."""
from __future__ import annotations

import asyncio
import json
import os
import re
import shutil
import subprocess
import sys
import threading
import time
from collections import Counter
from pathlib import Path

import tisa_ten_gioi
import winproc
from config import STATE_DIR, read_settings, update_settings

BAN = "v1"                                      # đổi thư viện hay mô hình thì tăng số: máy tải bộ mới vào thư mục mới rồi xoá bộ cũ
GOC = STATE_DIR / "giong-viet"
BO = GOC / BAN
WORKER = Path(__file__).resolve().parent / "giong_viet" / "worker.py"
SO_DO = BO / "do.json"
DA_GO = GOC / "da-go"                           # người dùng bấm gỡ: đừng tự tải lại
PHAN = STATE_DIR / "giong-cong-su.json"
DUNG_LUONG_TAI = "khoảng 600 MB"
RAM_TOI_THIEU, O_TOI_THIEU = 5.5, 3.0           # GB
RAM_NHE, O_NHE, TRONG_NHE = 3.3, 1.5, 0.9       # GB: máy chủ Linux 4 GB chạy bản nhẹ, lúc mở máy đọc phải còn trống chừng này
TY_LE_CHAM = 0.85                               # làm 1 giây tiếng mất hơn chừng này giây thì gọi sẽ vấp
NGHI_S, NGHI_NHE_S = 600.0, 150.0
CHO_NAP, CHO_TIENG = 30.0, 12.0
KIEU = ("cong_su", "co_dinh")

# (mã, tên trong bộ giọng, nam nữ, miền). Mỗi giới xếp từ giọng rõ và hợp trò chuyện nhất: cộng sự mới nhận giọng ở trên trước.
_BANG = (
    ("truc-ly", "Trúc Ly", "f", "Bắc"), ("mai-anh", "Mai Anh", "f", "Bắc"), ("ngoc-huyen", "Ngọc Huyền", "f", "Bắc"),
    ("doan-trang", "Đoan Trang", "f", "Bắc"), ("thuc-doan", "Thục Đoan", "f", "Nam"), ("my-duyen", "Mỹ Duyên", "f", "Nam"),
    ("thuy-dung", "Thùy Dung", "f", "Nam"), ("kim-thanh", "Kim Thanh", "f", "Nam"), ("ngoc-linh", "Ngọc Linh", "f", "Bắc"),
    ("quynh-anh", "Quỳnh Anh", "f", "Bắc"), ("ngoc-tran", "Ngọc Trân", "f", "Trung"), ("hai-dang", "Hải Đăng", "m", "Bắc"),
    ("quoc-tuan", "Quốc Tuấn", "m", "Bắc"), ("minh-triet", "Minh Triết", "m", "Nam"), ("thai-son", "Thái Sơn", "m", "Nam"),
    ("duc-tri", "Đức Trí", "m", "Nam"), ("minh-duc", "Minh Đức", "m", "Bắc"), ("thien-minh", "Thiện Minh", "m", "Bắc"),
    ("adam", "Adam", "m", "Nam"), ("xuan-vinh", "Xuân Vĩnh", "m", "Bắc"), ("thanh-binh", "Thanh Bình", "m", "Bắc"),
    ("pham-tuyen", "Phạm Tuyên", "m", "Bắc"), ("thien-tam-duc", "Thiền Tâm Đức", "m", "Bắc"), ("quang-son", "Quang Sơn", "m", "Trung"),
    ("adam-bac", "Adam bựa", "m", "Bắc"),
)
GIONG = [{"id": a, "trong_bo": b, "ten": "Adam Bắc" if a == "adam-bac" else b, "gioi": c, "mien": d} for a, b, c, d in _BANG]
THEO_ID = {g["id"]: g for g in GIONG}
CHINH = "doan-trang"                            # giọng chính khi người dùng chưa chọn giọng nào
THAY = {"f": "thuc-doan", "m": "minh-triet"}    # Hoài My, Nam Minh của Microsoft câm thì đọc thay
EDGE = {"f": "vi-VN-HoaiMyNeural", "m": "vi-VN-NamMinhNeural"}
EDGE_ANH = {"f": "en-US-EmmaMultilingualNeural", "m": "en-US-BrianMultilingualNeural"}      # đo 31/12: Andrew câm 2 trên 3 lần
# Đội có sẵn trong mọi bản cài: giọng ghim, để máy nào nghe cũng như nhau.
GHIM = {
    "dq-tam-tong-quan": "truc-ly", "dq-dai-quang-cao": "quoc-tuan", "dq-linh-content": "my-duyen", "dq-bao-bao-cao": "minh-triet",
    "dq-thao-tu-van": "thuc-doan", "dq-minh-huan-luyen": "hai-dang", "dq-ngoc-cham-soc": "thuy-dung", "dq-kien-ky-thuat": "quang-son",
    "dq-trang-da-kenh": "mai-anh", "dq-phuc-ke-toan": "thai-son", "dq-dung-dung-video": "xuan-vinh", "dq-hien-hoc-vu": "ngoc-linh",
    "dq-hoa-thiet-ke": "quynh-anh", "dq-liem-kiem-duyet": "thanh-binh", "dq-my-nghien-cuu": "ngoc-tran", "tisa-dau-noi": "duc-tri",
    "ha-ho-so": "ngoc-huyen", "han-hoi-nhom": "kim-thanh",
}


# ================================================================ trạng thái bộ giọng
_viec: dict = {"dang_tai": False, "phan_tram": 0, "loi": "", "luc_loi": 0.0}


def _doc_json(p: Path) -> dict:
    try:
        d = json.loads(p.read_text(encoding="utf-8"))
        return d if isinstance(d, dict) else {}
    except (OSError, ValueError):
        return {}


def _ghi_json(p: Path, d: dict) -> None:
    p.parent.mkdir(parents=True, exist_ok=True)
    t = p.with_name(p.name + ".tmp")
    t.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
    os.replace(t, p)


_NHO_DO = {"luc": 0.0, "d": {}}


def _so_do() -> dict:
    """Kết quả đo tốc độ, ghi sau khi tải và đọc thử xong: có tệp này là bộ giọng đủ và chạy được."""
    now = time.monotonic()
    if now - _NHO_DO["luc"] > 5:
        _NHO_DO.update(luc=now, d=_doc_json(SO_DO))
    return _NHO_DO["d"]


def da_co() -> bool:
    d = _so_do()
    return bool(d.get("ty_le")) and (bool(d.get("nhe")) or not la_nhe())     # đổi sang bản nhẹ mà chưa tải xong thì coi như chưa có


def cham() -> bool:
    return float(_so_do().get("ty_le") or 0) > TY_LE_CHAM


def dung_duoc() -> bool:
    """Bộ giọng đủ, máy đọc kịp, và máy đọc không vừa sập liên tiếp."""
    return da_co() and not cham() and time.monotonic() >= _MAY.nghi_toi


def trang_thai() -> dict:
    d = {"dung_luong": "khoảng 300 MB" if la_nhe() else DUNG_LUONG_TAI, "phan_tram": _viec["phan_tram"], "ty_le": _so_do().get("ty_le"), "ly_do": ""}
    if _viec["dang_tai"]:
        return {**d, "ma": "dang_tai"}
    if da_co():
        return {**d, "ma": "cham" if cham() else "san_sang"}
    if DA_GO.exists():
        return {**d, "ma": "da_go"}
    ly_do = _viec["loi"] or _khong_hop()
    return {**d, "ma": "loi" if _viec["loi"] else "khong_hop" if ly_do else "chua_tai", "ly_do": ly_do}


def _ram_gb() -> float:
    try:
        import ollama_local
        return float(ollama_local._ram_gb() or 0)       # noqa: SLF001
    except Exception:  # noqa: BLE001
        return 0.0


def la_nhe() -> bool:
    """Máy này dùng bản nhẹ của bộ giọng: máy chủ Linux dưới 6 GB, hoặc đã đo bản đủ mà đọc không kịp (tệp BO/nhe)."""
    if sys.platform != "linux":
        return False
    return 0 < _ram_gb() < RAM_TOI_THIEU or (BO / "nhe").exists()


def _trong_gb() -> float:
    """Bộ nhớ còn dùng được lúc này, GB. 0.0 là không biết."""
    try:
        with open("/proc/meminfo", encoding="utf-8") as f:
            return next((int(d.split()[1]) / 1024 ** 2 for d in f if d.startswith("MemAvailable:")), 0.0)
    except (OSError, ValueError):
        return 0.0


def _khong_hop() -> str:
    """Vì sao máy này không chạy được bộ giọng ("" là chạy được)."""
    if sys.maxsize < 2 ** 32 or sys.version_info < (3, 10):
        return "Máy cần Python 64-bit từ 3.10 trở lên."
    ram, nhe = _ram_gb(), la_nhe()
    if ram and ram < (RAM_NHE if nhe else RAM_TOI_THIEU):
        return f"Máy có {ram:.0f} GB bộ nhớ, bộ giọng cần từ {'4' if nhe else '6'} GB."
    try:
        GOC.parent.mkdir(parents=True, exist_ok=True)
        trong = shutil.disk_usage(GOC.parent).free / 1024 ** 3
    except OSError:
        return ""
    can = O_NHE if nhe else O_TOI_THIEU
    return f"Ổ đĩa còn {trong:.1f} GB, cần trống ít nhất {can:g} GB." if trong < can else ""


def _lenh(viec: str) -> list:
    return [sys.executable, "-s", str(WORKER), viec, "--goc", str(BO)] + (["--nhe"] if la_nhe() else [])


def _moi_truong() -> dict:
    return dict(os.environ, PYTHONNOUSERSITE="1", PYTHONUTF8="1", PYTHONIOENCODING="utf-8", TOKENIZERS_PARALLELISM="false", **({"MALLOC_ARENA_MAX": "2"} if la_nhe() else {}))


def _chay_cai(viec: str) -> None:
    """Luồng nền: tải bộ giọng (install) hoặc đo lại tốc độ (do)."""
    cuoi: dict = {}
    try:
        BO.mkdir(parents=True, exist_ok=True)
        p = subprocess.Popen(_lenh(viec), stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, cwd=str(BO),
                             env=_moi_truong(), **winproc.kwargs_no_window())
        hen = threading.Timer(3 * 3600, p.kill)
        hen.daemon = True
        hen.start()
        try:
            for dong in p.stdout:
                try:
                    d = json.loads(dong.decode("utf-8", "replace"))
                except ValueError:
                    continue
                if isinstance(d, dict):
                    cuoi = d
                    _viec["phan_tram"] = max(_viec["phan_tram"], int(d.get("phan_tram") or 0))
            p.wait()
        finally:
            hen.cancel()
        if cuoi.get("ok") and cuoi.get("ty_le"):
            _ghi_json(SO_DO, {k: cuoi[k] for k in ("ty_le", "nap", "tieng_dau", "nhe") if k in cuoi})
            _NHO_DO["luc"] = -1e9
            _viec["loi"] = ""
            for x in GOC.iterdir():                      # bộ của bản trước
                if x.is_dir() and x.name != BAN:
                    shutil.rmtree(x, ignore_errors=True)
        else:
            _viec["loi"] = str(cuoi.get("error") or f"mã {p.returncode}")[:240]
    except Exception as e:  # noqa: BLE001 - tải giọng hỏng thì vẫn còn giọng miễn phí
        _viec["loi"] = f"{type(e).__name__}: {e}"[:240]
    finally:
        _viec.update(dang_tai=False, luc_loi=time.time() if _viec["loi"] else 0.0)
        print(f"[giong viet] {viec}: {_viec['loi'] or 'xong, tỷ lệ ' + str(cuoi.get('ty_le'))}", file=sys.stderr)


_KHOA = threading.Lock()


def bat_dau(viec: str = "install") -> bool:
    with _KHOA:
        if _viec["dang_tai"]:
            return False
        _viec.update(dang_tai=True, phan_tram=0, loi="")
    if viec == "install":
        DA_GO.unlink(missing_ok=True)
    threading.Thread(target=_chay_cai, args=(viec,), name="tisa-giong-viet", daemon=True).start()
    return True


def _may_chu_dang_cai() -> bool:
    """VPS đang cài tuần tự các công cụ (bộ giọng cũng nằm trong lượt đó): đợi, khỏi dồn hai lượt tải vào một máy nhỏ."""
    try:
        import tisa_do_nghe
        return tisa_do_nghe.dang_cai()
    except Exception:  # noqa: BLE001
        return False


async def _tu_tai() -> None:
    """Sau khi khởi động một lúc: máy đủ sức mà chưa có bộ giọng thì tải ngầm. Hỏng thì vài giờ sau thử lại."""
    await asyncio.sleep(float(os.getenv("TISA_GIONG_VIET_CHO") or 75))
    cho, do_lai = 1800.0, False
    while not os.getenv("TISA_SKIP_GIONG_VIET"):
        if da_co() and cham() and sys.platform == "linux" and not la_nhe() and not DA_GO.exists():
            (BO / "nhe").touch()                         # bản đủ đọc không kịp trên máy này: tải thêm bản nhẹ (165 MB) rồi đo lại
        if not _viec["dang_tai"] and not DA_GO.exists() and await asyncio.to_thread(_may_chu_dang_cai):
            await asyncio.sleep(30)
            continue
        if da_co() and cham() and la_nhe() and not do_lai and not _viec["dang_tai"] and not DA_GO.exists():
            do_lai = True                                # lần đo trước có thể rơi vào lúc máy chủ đang bận
            bat_dau("do")
            await asyncio.sleep(60)
            continue
        if (da_co() and not _viec["dang_tai"]) or DA_GO.exists():
            return
        if not _viec["dang_tai"] and not await asyncio.to_thread(_khong_hop):
            if _viec["loi"]:
                await asyncio.sleep(cho)
                cho = min(cho * 2, 6 * 3600)
                if da_co() or DA_GO.exists() or _viec["dang_tai"]:
                    continue
            bat_dau()
        await asyncio.sleep(60)


# ================================================================ máy đọc (tiến trình riêng, mở khi cần)
class _May:
    def __init__(self):
        self.p = None
        self.loop = None
        self.san = None                 # asyncio.Event: đã nạp xong
        self.hang: dict = {}            # mã câu -> asyncio.Queue
        self.so = 0
        self.luc = 0.0
        self.khoa = None
        self.nghi_toi = 0.0
        self.sap: list = []

    def song(self) -> bool:
        return self.p is not None and self.p.returncode is None

    async def mo(self) -> None:
        self.luc = time.monotonic()
        if self.loop is not asyncio.get_running_loop():
            self.loop, self.khoa, self.p, self.hang = asyncio.get_running_loop(), asyncio.Lock(), None, {}
        async with self.khoa:
            if not self.song():
                if la_nhe() and 0 < _trong_gb() < TRONG_NHE:
                    raise RuntimeError(f"máy chủ còn trống {_trong_gb():.1f} GB bộ nhớ, chưa mở máy đọc")
                self.san = asyncio.Event()
                nk = open(GOC / "may-doc.log", "wb")    # noqa: SIM115 - tiến trình con giữ tệp này
                try:
                    self.p = await asyncio.create_subprocess_exec(
                        *_lenh("serve"), stdin=asyncio.subprocess.PIPE, stdout=asyncio.subprocess.PIPE, stderr=nk, cwd=str(BO),
                        env=_moi_truong(), **winproc.kwargs_no_window())
                finally:
                    nk.close()
                asyncio.create_task(self._nghe(self.p))
                asyncio.create_task(self._tu_tat(self.p))
        p = self.p
        cho = asyncio.create_task(self.san.wait())
        try:
            t0 = time.monotonic()
            while not cho.done():
                await asyncio.wait([cho], timeout=0.25)
                if p.returncode is not None or time.monotonic() - t0 > CHO_NAP:
                    raise RuntimeError("máy đọc không mở được")
        finally:
            cho.cancel()

    async def _nghe(self, p) -> None:
        try:
            while True:
                n = int.from_bytes(await p.stdout.readexactly(4), "big")
                d = json.loads(await p.stdout.readexactly(n))
                tieng = await p.stdout.readexactly(d["n"]) if d.get("n") else b""
                if d.get("loai") == "san":
                    self.san.set()
                    continue
                h = self.hang.get(d.get("id"))
                if h is not None:
                    h.put_nowait((d["loai"], tieng or d.get("ly_do") or ""))
        except (asyncio.IncompleteReadError, ConnectionError, ValueError):
            pass
        await p.wait()
        if self.p is p:
            self.p = None
        for h in list(self.hang.values()):
            h.put_nowait(("loi", "máy đọc đã tắt"))
        if p.returncode not in (0, None) and not getattr(p, "_tisa_tat", False):
            now = time.monotonic()
            self.sap = [t for t in self.sap if now - t < 600] + [now]
            if len(self.sap) >= 3:
                self.nghi_toi, self.sap = now + 900, []
                print("[giong viet] máy đọc sập 3 lần liền, nghỉ 15 phút (xem giong-viet/may-doc.log)", file=sys.stderr)

    async def _tu_tat(self, p) -> None:
        while p.returncode is None:
            await asyncio.sleep(30)
            if not self.hang and time.monotonic() - self.luc > (NGHI_NHE_S if la_nhe() else NGHI_S):
                self.tat(p)
                return

    def tat(self, p=None) -> None:
        p = p or self.p
        if p is None or p.returncode is not None:
            return
        p._tisa_tat = True          # noqa: SLF001
        try:
            p.stdin.close()         # máy đọc thấy hết đầu vào là tự thoát
        except Exception:  # noqa: BLE001
            pass

        def _ep():
            if p.returncode is None:
                try:
                    p.kill()
                except ProcessLookupError:
                    pass
        try:
            asyncio.get_running_loop().call_later(5, _ep)
        except RuntimeError:
            _ep()

    def _gui(self, d: dict) -> None:
        self.p.stdin.write(json.dumps(d, ensure_ascii=False).encode("utf-8") + b"\n")

    async def doc(self, chu: str, gid: str, he_so: float):
        """Generator từng khúc mp3. Ném lỗi TRƯỚC khúc đầu nếu máy đọc hỏng, để nơi gọi còn đổi sang giọng khác."""
        await self.mo()
        g = THEO_ID[gid]
        self.so += 1
        i, h = self.so, asyncio.Queue()
        self.hang[i] = h
        try:
            ty = float(_so_do().get("ty_le") or 0)
            self._gui({"id": i, "chu": chu, "giong": g["trong_bo"], "he_so": he_so, "bo_dem": 0.0 if ty < 0.5 else 0.8})
            await self.p.stdin.drain()
            # Trình duyệt xin sẵn vài khúc một lúc, máy đọc làm lần lượt: còn câu trước đang ra tiếng thì chưa phải là treo.
            while True:
                try:
                    dau = await _cho(h, CHO_TIENG)
                    break
                except asyncio.TimeoutError:
                    if min(self.hang) == i or not self.song():
                        raise RuntimeError("máy đọc không ra tiếng") from None
            if dau[0] != "am":
                raise RuntimeError(dau[1] or "không có tiếng")
        except BaseException:
            self._bo(i)
            raise

        async def _ra():
            try:
                k = dau
                while k[0] == "am":
                    yield k[1]
                    k = await _cho(h, CHO_TIENG)
            finally:
                self._bo(i)
        return _ra()

    def _bo(self, i: int) -> None:
        self.luc = time.monotonic()
        if self.hang.pop(i, None) is not None and self.song():
            try:
                self._gui({"huy": i})
            except Exception:  # noqa: BLE001
                pass


async def _cho(h: asyncio.Queue, giay: float):
    """Chờ máy đọc, đếm theo từng nhịp nửa giây. Cả máy chủ đứng 9 giây thì chỉ tính là một nhịp: trước đây nó tính đủ 9 giây, cho là máy đọc treo
    rồi bỏ câu đang đọc dở, trong khi tiếng đã nằm sẵn trong ống (nghe giọng khác đọc lại nguyên câu, 01/01/2027)."""
    for _ in range(max(1, round(giay * 2))):
        try:
            return await asyncio.wait_for(h.get(), 0.5)
        except asyncio.TimeoutError:
            pass
    raise asyncio.TimeoutError


_MAY = _May()


def _he_so(rate: str) -> float:
    m = re.fullmatch(r"\s*([+-]?\d+(?:\.\d+)?)%\s*", str(rate or ""))
    return max(0.7, min(1.5, 1 + float(m.group(1)) / 100)) if m else 1.0


_BO_KY_TU = re.compile("[\U0001F000-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200D]")


def _sach(chu: str) -> str:
    return " ".join(_BO_KY_TU.sub(" ", str(chu or "")).split())


async def doc(chu: str, gid: str, rate: str = "+0%"):
    chu = _sach(chu)
    if not any(c.isalnum() for c in chu):
        raise RuntimeError("không có chữ để đọc")
    return await _MAY.doc(chu, gid, _he_so(rate))


async def doc_het(chu: str, gid: str, rate: str = "+0%") -> bytes:
    """Cả câu thành một tệp mp3 (tin thoại). Gọi từ vòng lặp khác cũng được."""
    async def _gom():
        return b"".join([k async for k in await doc(chu, gid, rate)])
    if _MAY.loop is not None and _MAY.loop is not asyncio.get_running_loop() and _MAY.loop.is_running():
        return await asyncio.wrap_future(asyncio.run_coroutine_threadsafe(_gom(), _MAY.loop))
    return await _gom()


async def lam_nong() -> bool:
    if not dung_duoc():
        return False
    try:
        await _MAY.mo()
        return True
    except Exception as e:  # noqa: BLE001 - câu đầu sẽ tự mở lại hoặc dùng giọng khác
        print(f"[giong viet] mở máy đọc: {type(e).__name__}: {e}", file=sys.stderr)
        return False


# ================================================================ chia giọng cho cộng sự
_KHOA_PHAN = threading.RLock()


def _khoa_ten(ds: list) -> dict:
    """{slug: khoá người}. "Đạt Đấu Nối (Marketing AI Agent)" là bản sao của "Đạt Đấu Nối" ở công ty khác: cùng một người, cùng một giọng.
    Hai cộng sự khác nhau tình cờ cùng tên "Mai" thì vẫn là hai người."""
    kq, co = {}, set()
    for a in sorted(ds, key=lambda a: a["slug"]):
        k = " ".join(re.sub(r"\([^)]*\)", " ", a["ten"]).split()).casefold()
        if "(" not in a["ten"]:
            if k in co:
                k += "|" + a["slug"]
            co.add(k)
        kq[a["slug"]] = k
    return kq


def chia(ds: list, cu: dict) -> dict:
    """ds: [{slug, ten}], cu: kết quả lần trước. Trả {slug: {ten, gioi, doan, giong, tay}}. Thuần, thử được không cần máy chủ."""
    kq, dem, khoa = {}, Counter(), _khoa_ten(ds)

    def dat(a, gid, tay=False):
        g = tisa_ten_gioi.doan(a["ten"])
        kq[a["slug"]] = {"ten": a["ten"], "gioi": THEO_ID[gid]["gioi"], "doan": g, "giong": gid, "tay": tay}
    con = []
    for a in ds:
        c = cu.get(a["slug"]) or {}
        g, gid = tisa_ten_gioi.doan(a["ten"]), c.get("giong")
        if gid in THEO_ID and (c.get("tay") or c.get("ten") == a["ten"] or g == THEO_ID[gid]["gioi"]):
            dat(a, gid, bool(c.get("tay")))
        elif a["slug"] in GHIM and g in ("", THEO_ID[GHIM[a["slug"]]]["gioi"]):
            dat(a, GHIM[a["slug"]])
        else:
            con.append(a)
    nhom = {}
    for a in ds:
        if a["slug"] in kq:
            nhom.setdefault(khoa[a["slug"]], kq[a["slug"]]["giong"])
    dem.update(nhom.values())
    # Tên nhận ra nam nữ thì chia trước; tên chỉ có việc làm ("Chuyên Gia SEO Web") lấp vào giới đang ít người hơn.
    for a in sorted(con, key=lambda a: (tisa_ten_gioi.doan(a["ten"]) == "", a["slug"])):
        n = khoa[a["slug"]]
        gid = nhom.get(n)
        g = tisa_ten_gioi.doan(a["ten"])
        if not gid or (g and g != THEO_ID[gid]["gioi"]):
            if not g:
                tai = {x: sum(dem[v["id"]] for v in GIONG if v["gioi"] == x) / sum(1 for v in GIONG if v["gioi"] == x) for x in ("f", "m")}
                g = "f" if tai["f"] <= tai["m"] else "m"
            # GIONG xếp từ rõ nhất: bằng nhau thì lấy giọng rõ hơn. Giọng chính của TISA Agent để dành, chỉ dùng khi đã hết giọng.
            gid = min((v for v in GIONG if v["gioi"] == g), key=lambda v: (dem[v["id"]] + (0.5 if v["id"] == CHINH else 0)))["id"]
            nhom.setdefault(n, gid)
            dem[gid] += 1
        dat(a, gid)
    return kq


def _ds_cong_su(goc: str) -> list:
    import main
    import tisa_core
    ds = []
    for f in sorted(main._agents_dir(goc).glob("*.md")):         # noqa: SLF001
        if tisa_core.is_core_slug(f.stem):
            continue
        meta, _ = main._read_md(f)                               # noqa: SLF001
        ds.append({"slug": f.stem, "ten": str(meta.get("name") or f.stem).strip(), "meta": meta})
    return ds


def _khoa_nao(goc: str) -> str:
    return Path(str(goc)).name or "brain"


def phan(goc: str) -> dict:
    """Giọng của mọi cộng sự trong một bộ não, có lưu lại."""
    with _KHOA_PHAN:
        so = _doc_json(PHAN)
        k = _khoa_nao(goc)
        cu = so.get(k) if isinstance(so.get(k), dict) else {}
        kq = chia(_ds_cong_su(goc), cu)
        if kq != cu:
            so[k] = kq
            _ghi_json(PHAN, so)
        return kq


_NHO_MOT: dict = {}


def cua(goc: str, slug: str) -> dict:
    """Giọng của một cộng sự: {"giong", "gioi"}. Nhớ 60 giây vì mỗi câu đọc đều hỏi."""
    k = (str(goc), slug)
    n = _NHO_MOT.get(k)
    if n and time.monotonic() - n[0] < 60:
        return n[1]
    d = phan(goc).get(slug) or {}
    _NHO_MOT[k] = (time.monotonic(), d)
    return d


def dat_tay(goc: str, slug: str, gid: str) -> dict:
    """gid rỗng: trả về cho máy tự chọn."""
    with _KHOA_PHAN:
        so = _doc_json(PHAN)
        k = _khoa_nao(goc)
        d = dict(phan(goc))
        if slug not in d:
            raise KeyError(slug)
        if gid:
            d[slug] = {**d[slug], "giong": gid, "gioi": THEO_ID[gid]["gioi"], "tay": True}
        else:
            d.pop(slug)
        so[k] = d
        _ghi_json(PHAN, so)
        _NHO_MOT.clear()
        return phan(goc)[slug]


# ================================================================ câu này đọc bằng giọng nào
def kieu(cfg: dict) -> str:
    k = str((cfg.get("voice") or {}).get("giong_kieu") or "")
    return k if k in KIEU else KIEU[0]


def giong_chinh(cfg: dict) -> str:
    """Giọng chính khi nó thuộc bộ này: người dùng đã chọn, hoặc chưa từng chọn giọng nào. "" là đang chọn giọng của nhà khác.
    `da_chon_giong`: từ bản này, tự tay chọn "Tự động theo thứ tiếng" (edge_voice auto) là một lựa chọn thật, không phải chưa chọn."""
    v = cfg.get("voice") or {}
    nha = str(v.get("tts_provider") or "edge").lower()
    if nha == "viet":
        return v.get("viet_voice") if v.get("viet_voice") in THEO_ID else CHINH
    return CHINH if nha == "edge" and str(v.get("edge_voice") or "auto") == "auto" and not v.get("da_chon_giong") else ""


def thu_tieng(text: str, en: str = "") -> str:
    """"vi" | "en" | "khac". `en` là lời trình duyệt đoán cho CẢ câu trả lời, tin trước."""
    import phien_am
    if en in ("0", "1"):
        return "en" if en == "1" else "vi"
    if phien_am.is_english_text(text):
        return "en"
    if phien_am._looks_vietnamese(text):         # noqa: SLF001
        return "vi"
    if phien_am._NOT_VI.search(text) or re.search(r"[\u0370-\u1CFF\u2C00-\uD7FF]", text):     # noqa: SLF001
        return "khac"
    return "vi"


def _cua_ai(brain: str, ai: str) -> dict:
    """Giọng của cộng sự theo mã. Chưa có trong bộ não này (Đạt, Hân chưa cài) thì vẫn lấy giọng ghim, khỏi về giọng chung."""
    import main
    d = cua(main._brain_root(brain), ai)                            # noqa: SLF001
    if d or ai not in GHIM:
        return d
    return {"giong": GHIM[ai], "gioi": THEO_ID[GHIM[ai]]["gioi"]}


def quyet(text: str, voice: str, sid: str, brain: str, en: str, cfg: dict, ai: str = "") -> dict:
    """{"viet": id hoặc "", "edge": giọng Edge dự phòng hoặc "", "thay": giọng Edge đang câm mà bộ này đọc thay}. {} = đi đường cũ."""
    nha = str((cfg.get("voice") or {}).get("tts_provider") or "edge").lower()
    tieng = thu_tieng(text, en)
    if voice.startswith("viet:"):                                   # nghe thử đúng một giọng
        g = THEO_ID.get(voice[5:]) or THEO_ID[CHINH]
        return {"viet": g["id"] if dung_duoc() else "", "edge": EDGE[g["gioi"]], "thay": ""}
    gid = gioi = ""
    rieng = False
    if ai and not sid and kieu(cfg) == "cong_su":
        c = _cua_ai(brain, ai)
        gid, gioi, rieng = c.get("giong", ""), c.get("gioi", ""), bool(c)
    if sid and kieu(cfg) == "cong_su":
        import main
        a = main._voice_agent(sid, brain)                           # noqa: SLF001
        if a:
            c = cua(a["brain"], a["slug"])
            gid, gioi, rieng = c.get("giong", ""), c.get("gioi", ""), bool(c)
    if not rieng:
        gid = giong_chinh(cfg)
        gioi = THEO_ID[gid]["gioi"] if gid else ""
    if not gid:
        import tisa_giong_du_phong as dp
        if nha == "edge" and tieng == "vi" and dung_duoc():
            import phien_am
            chinh = phien_am.speech_plan(text, voice, {"1": True, "0": False}.get(en))[1]
            if chinh in EDGE.values() and dp._nghi(chinh):          # noqa: SLF001
                return {"viet": THAY[phien_am.voice_gender(chinh)], "edge": "", "thay": chinh}
        return {}
    if tieng == "khac":
        return {}
    if tieng == "en":
        # Câu tiếng Anh: giọng Anh cùng giới. Người dùng đang trả tiền cho giọng OpenAI, ElevenLabs thì để giọng đó đọc.
        return {"viet": "", "edge": EDGE_ANH[gioi], "thay": ""} if nha in ("edge", "viet") else {}
    if dung_duoc():
        return {"viet": gid, "edge": EDGE[gioi], "thay": ""}
    return {"viet": "", "edge": EDGE[gioi], "thay": ""} if rieng and nha in ("edge", "viet") or nha == "viet" else {}


async def cho_tts(text: str, voice: str, rate: str, en: str, sid: str, brain: str, cfg: dict, ai: str = "", tu: float = 0.0, cat: bool = False):
    """Cho GET /tts: (generator mp3 hoặc None, giọng Edge phải dùng thay hoặc ""). `tu`, `cat`: xem tisa_giong_giu."""
    try:
        q = await asyncio.to_thread(quyet, text, voice, sid, brain, en, cfg, ai)
    except Exception as e:  # noqa: BLE001 - chọn giọng hỏng thì đọc như trước, không được câm
        print(f"[giong viet] chọn giọng: {type(e).__name__}: {e}", file=sys.stderr)
        return None, "" if not voice.startswith("viet:") else EDGE["f"]
    if q.get("viet"):
        try:
            import tisa_giong_giu as giu
            k = ("viet", q["viet"], str(rate), _sach(text))
            gen = await giu.mo(k, lambda: doc(text, q["viet"], rate), tu, giu.tep_thua(k) if cat else None)
            if q.get("thay"):
                import tisa_giong_du_phong as dp
                dp.bao_thay(q["thay"], THEO_ID[q["viet"]]["ten"])
            return gen, ""
        except Exception as e:  # noqa: BLE001 - máy đọc hỏng: câu này về giọng miễn phí
            print(f"[giong viet] {type(e).__name__}: {e}", file=sys.stderr)
    return None, q.get("edge") or ""


def giong_goi(cfg: dict, goc: str, slug: str, ds: list, chon: str = "") -> str:
    """Gọi bằng ChatGPT Live hay Gemini: giọng của nhà đó cho cộng sự này, đúng giới, mỗi người một giọng cho tới khi hết. `chon` là giọng
    người dùng đã chọn trong hồ sơ cộng sự. "" = dùng giọng chung."""
    if kieu(cfg) != "cong_su":
        return ""
    if chon in ds:
        return chon
    p = phan(goc)
    toi = p.get(slug)
    hop = [g for g in ds if GIOI_GOI.get(g.lower()) == (toi or {}).get("gioi")]
    if not hop:
        return ""
    cung = sorted((s for s, d in p.items() if d["gioi"] == toi["gioi"]), key=lambda s: (s not in GHIM, s))
    return hop[cung.index(slug) % len(hop)]


# Nam hay nữ của giọng ChatGPT Live, Gemini, OpenAI: cùng bảng với dashboard/voice-catalog.js.
GIOI_GOI = {**dict.fromkeys("juniper maple sol vale aoede kore leda zephyr marin coral sage shimmer nova".split(), "f"),
            **dict.fromkeys("arbor breeze cove ember spruce puck charon fenrir orus cedar ash ballad echo verse fable onyx".split(), "m")}


# ================================================================ giao diện
def _bang() -> dict:
    cfg = read_settings()
    return {"ok": True, "kieu": kieu(cfg), "chinh": giong_chinh(cfg), "bo": trang_thai(),
            "giong": [{k: g[k] for k in ("id", "ten", "gioi", "mien")} for g in GIONG]}


def gan(app) -> None:
    from fastapi import Body, Query
    from fastapi.responses import JSONResponse

    @app.on_event("startup")
    async def _khoi_dong():
        app.state.tisa_giong_viet = asyncio.create_task(_tu_tai())

    @app.on_event("shutdown")
    async def _tat():
        _MAY.tat()

    @app.get("/tts/giong-viet")
    def _xem():
        return _bang()

    @app.get("/tts/giong-viet/cong-su")
    def _cong_su(brain: str = Query("brain"), sid: str = Query("")):
        """Giọng của từng cộng sự. Có `sid`: chỉ cộng sự của hội thoại đó (cửa sổ cuộc gọi)."""
        import agent_avatar
        import main
        goc = main._brain_root(brain)                            # noqa: SLF001
        if sid:
            a = main._voice_agent(sid, brain)                    # noqa: SLF001
            d = cua(a["brain"], a["slug"]) if a else {}
            return {"ok": True, "slug": a["slug"] if a and d else "", **d}
        p = phan(goc)
        return {"ok": True, "ds": [{"slug": a["slug"], **p[a["slug"]], "avatar": agent_avatar.for_agent(a["meta"], a["slug"])}
                                   for a in _ds_cong_su(goc) if a["slug"] in p]}

    @app.post("/tts/lam-nong")
    async def _nong():
        """Trang chat gọi lúc gửi câu mà loa đang bật: mở sẵn máy đọc trong lúc AI còn nghĩ."""
        return {"ok": await lam_nong()}

    # Đường ghi nằm dưới /settings: cổng phân quyền chỉ cho admin đổi cài đặt.
    @app.post("/settings/giong-viet/luu")
    def _luu(d: dict = Body(...)):
        moi = {}
        if d.get("kieu") in KIEU:
            moi["giong_kieu"] = d["kieu"]
        if d.get("chinh") in THEO_ID:
            moi.update(tts_provider="viet", viet_voice=d["chinh"])
        if not moi:
            return JSONResponse({"ok": False, "error": "Không có gì để lưu."}, status_code=400)
        update_settings({"voice": moi})
        return _bang()

    @app.post("/settings/giong-viet/cong-su")
    def _dat(d: dict = Body(...)):
        import main
        gid = str(d.get("giong") or "")
        if gid and gid not in THEO_ID:
            return JSONResponse({"ok": False, "error": "Không có giọng này."}, status_code=400)
        try:
            return {"ok": True, **dat_tay(main._brain_root(str(d.get("brain") or "brain")), str(d.get("slug") or ""), gid)}   # noqa: SLF001
        except KeyError:
            return JSONResponse({"ok": False, "error": "Không thấy cộng sự này."}, status_code=404)

    @app.post("/settings/giong-viet/bo")
    async def _bo_giong(d: dict = Body(...)):
        viec = d.get("viec")
        if viec == "tai":
            ly_do = await asyncio.to_thread(_khong_hop)
            if ly_do:
                return JSONResponse({"ok": False, "error": ly_do}, status_code=400)
            bat_dau()
        elif viec == "do":
            _MAY.tat()
            bat_dau("do" if (BO / "mo_hinh").is_dir() else "install")
        elif viec == "go":
            if _viec["dang_tai"]:
                return JSONResponse({"ok": False, "error": "Đang tải, chờ xong rồi gỡ."}, status_code=400)
            p = _MAY.p
            _MAY.tat()
            if p is not None:
                try:
                    await asyncio.wait_for(p.wait(), 8)
                except asyncio.TimeoutError:
                    pass
            await asyncio.to_thread(shutil.rmtree, BO, True)
            GOC.mkdir(parents=True, exist_ok=True)
            DA_GO.write_text("1", encoding="utf-8")
            _NHO_DO["luc"] = -1e9
        else:
            return JSONResponse({"ok": False, "error": "Không rõ việc."}, status_code=400)
        return _bang()
