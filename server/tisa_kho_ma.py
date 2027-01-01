"""tisa_kho_ma.py - Lấy mã TISA Agent bản mới từ tisaagent.com.

Kho mã nằm trong két của tisaagent.com: `ban.json` ghi bản mới nhất, `goc-*.bundle` là toàn bộ mã tới V5.09 và `*.bundle` là phần thêm từ đó
tới bản mới. Mỗi gói là một git bundle, nên cập nhật vẫn là `git fetch` + hòa trộn như trước, máy có mã sửa riêng không bị ghi đè, hỏng thì
tự lùi.

Hai dòng bản dùng chung tệp này:
  - Có TISA_HE.json (hệ thống tài khoản): tiền tố kho-ma/, tải bằng khoá máy hoặc mã cài.
  - Không có (máy học viên cài từ trước): tiền tố kho-cu/, tải bằng khoá máy nếu đã nối tài khoản, không thì bằng chính dấu học viên đang có
    trên máy, không phải đăng nhập hay điền gì thêm. Kho GitHub còn mở thì vẫn là đường dự phòng.

Chỉ dùng stdlib (updater chạy được cả khi thư viện hỏng); mở khoá máy cần cryptography, chỉ nạp lúc cần.
Chạy tay: python tisa_kho_ma.py [ban|tai]
"""
from __future__ import annotations

import hashlib
import json
import os
import re
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STATE_DIR = Path(os.getenv("TISA_STATE_DIR") or ROOT / "server")
THU_MUC = STATE_DIR / "kho-ma"
NGUON = THU_MUC / "nguon.json"              # gói đã tải sẵn cho bộ cập nhật
KHO_CU = "https://github.com/tieusangstudio-hash/tisa-bot.git"
KHO_CU_RAW = os.getenv("TISA_KHO_CU_RAW") or "https://raw.githubusercontent.com/tieusangstudio-hash/tisa-bot/main"
REF_CU = "refs/tisa/kho-cu"
REF_MOI = "refs/tisa/ban-moi"
# git không bao giờ được dừng lại hỏi mật khẩu hay bật cửa sổ đăng nhập: kho không mở cho máy này thì báo lỗi ngay. Mạng đứng thì một phút bỏ.
GIT_IM = {"GIT_TERMINAL_PROMPT": "0", "GCM_INTERACTIVE": "never", "GIT_ASKPASS": "", "GIT_HTTP_LOW_SPEED_LIMIT": "1000", "GIT_HTTP_LOW_SPEED_TIME": "60"}
_khoa = threading.RLock()
_nho = {"luc": 0.0, "d": None, "loi": "", "khoa": False, "hong": 0.0}
_gh: dict = {}


class LoiKho(Exception):
    khoa = False            # True: Học Viện đang tạm dừng máy này, không thử đường khác


def _co(n: int) -> dict:
    return {"creationflags": 0x08000000} if sys.platform == "win32" else {}


def git(*a, cho=900, vao=None, tai_cho=False):
    """tai_cho: chỉ nhìn những gì đang có trên máy, không cho git tự đi lấy thứ còn thiếu (máy cài kiểu rút gọn)."""
    try:
        return subprocess.run(["git", *a], cwd=str(ROOT), capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=cho, input=vao,
                              env={**os.environ, **GIT_IM, **({"GIT_NO_LAZY_FETCH": "1"} if tai_cho else {})}, **({} if vao is not None else {"stdin": subprocess.DEVNULL}), **_co(0))
    except subprocess.TimeoutExpired:
        return subprocess.CompletedProcess(["git", *a], 124, "", "timed out")


def he_moi() -> bool:
    ep = (os.getenv("TISA_HE") or "").strip()
    return ep == "2" if ep in ("1", "2") else (ROOT / "TISA_HE.json").is_file()


def _json(p: Path) -> dict:
    try:
        d = json.loads(p.read_text(encoding="utf-8"))
        return d if isinstance(d, dict) else {}
    except (OSError, ValueError):
        return {}


def _ghi(p: Path, d) -> None:
    p.parent.mkdir(parents=True, exist_ok=True)
    t = p.with_name(p.name + ".tam")
    t.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
    os.replace(t, p)


# ------------------------------------------------------------------ đường vào kho
def cong() -> str:
    return (os.getenv("TISA_TAI_KHOAN_CONG") or _json(ROOT / "server" / "tisa_tai_khoan.json").get("cong") or "https://tisaagent.com").rstrip("/")


def _khoa_may() -> str:
    """Khoá nối tài khoản của máy, hoặc "" nếu máy chưa nối tài khoản nào."""
    khoa = _json(STATE_DIR / "tai-khoan" / "trang-thai.json").get("khoa")
    if not khoa:
        return ""
    try:
        from cryptography.fernet import Fernet
        return Fernet((STATE_DIR / "tai-khoan" / "khoa-rieng").read_bytes().strip()).decrypt(khoa.encode()).decode()
    except Exception as e:  # noqa: BLE001
        raise LoiKho("Khoá nối tài khoản của máy này đã hỏng. Mở mục Tài khoản TISA, nối lại tài khoản.") from e


def _dau_hoc_vien() -> str:
    """Dấu học viên đang có trên máy, dạng dòng authorization. "" nếu máy chưa xác nhận học viên."""
    may_chu, s = False, {}
    try:
        if str(ROOT / "server") not in sys.path:
            sys.path.append(str(ROOT / "server"))
        import tisa_kich_hoat as kh
        may_chu, s = kh.la_may_chu(), kh.trang_thai_may()
        if may_chu:
            return "Ky " + kh.ky_kho()
    except Exception:  # noqa: BLE001 - thư viện hỏng vẫn đọc được tệp
        s = s or _json(STATE_DIR / "kich_hoat" / "may.json")
    token, may = str(s.get("token") or ""), str(s.get("may_id") or "")
    return f"Cu {token}~{may}" if re.fullmatch(r"[\w-]{20,120}", token) and re.fullmatch(r"[\w-]{8,40}", may) else ""


def _dau_yeu_cau() -> dict:
    return {"user-agent": "TISA-BOT", "x-tisa-he": "docker" if Path("/.dockerenv").exists() else sys.platform, "x-tisa-ban": ban_may()}


def _duong(ten: str, bo_khoa_may: bool = False) -> tuple:
    """(địa chỉ, đầu yêu cầu) để lấy một tệp trong kho."""
    c, h = cong(), _dau_yeu_cau()
    ma = (os.getenv("TISA_MA_CAI") or "").strip()
    if ma:
        return f"{c}/kho/{ma}/{ten}", h
    moi, duong = he_moi(), "kho" if he_moi() else "kho-cu"
    khoa = "" if bo_khoa_may else _khoa_may()
    dau = "Bearer " + khoa if khoa else "" if moi else _dau_hoc_vien()
    if not dau:
        raise LoiKho("Máy này chưa nối tài khoản tisaagent.com nên chưa lấy được bản mới. Mở mục Tài khoản TISA, bấm Nối tài khoản." if moi else
                     "Máy này chưa xác nhận học viên nên chưa lấy được bản mới. Mở TISA Agent, điền thông tin học viên rồi thử lại.")
    h["authorization"] = dau
    return (f"{c}/api/may/{duong}" if ten == "ban.json" else f"{c}/api/may/{duong}-tai?ten={ten}"), h


def _mo(ten: str, tu: int = 0, cho: float = 60, _lai: bool = False):
    dc, h = _duong(ten, _lai)
    if tu:
        h["range"] = f"bytes={tu}-"
    try:
        return urllib.request.urlopen(urllib.request.Request(dc, headers=h), timeout=cho)
    except urllib.error.HTTPError as e:
        if e.code == 416:
            raise
        try:
            j = json.loads(e.read().decode("utf-8"))
            j = j if isinstance(j, dict) else {}
        except Exception:  # noqa: BLE001
            j = {}
        # Máy cũ từng nối tài khoản rồi bị gỡ khỏi tài khoản: vẫn còn dấu học viên thì dùng dấu đó.
        if e.code == 401 and j.get("da_go") and not _lai and not he_moi() and _dau_hoc_vien():
            return _mo(ten, tu, cho, True)
        loi = LoiKho(str(j.get("error") or "") or f"tisaagent.com báo lỗi {e.code}. Thử lại sau ít phút.")
        loi.khoa = bool(j.get("khoa")) or (e.code == 403 and not j.get("khong_ro") and h.get("authorization", "").startswith("Bearer "))
        raise loi from e
    except (OSError, ValueError) as e:
        raise LoiKho("Chưa vào được tisaagent.com. Kiểm tra mạng rồi thử lại.") from e


# ------------------------------------------------------------------ bản mới nhất
def _so(v) -> tuple:
    x = [int(n) for n in re.findall(r"\d+", str(v or ""))[:3]]
    return tuple(x + [0] * (3 - len(x)))


def ban_may() -> str:
    try:
        return (ROOT / "VERSION").read_text(encoding="utf-8").strip()[:20]
    except OSError:
        return ""


def ban(ep: bool = False) -> dict:
    """Bản mới nhất trên tisaagent.com. Nhớ 10 phút; mất mạng thì dùng bản đã lưu, kèm lỗi để màn hình nói đúng."""
    with _khoa:
        if _nho["d"] and not ep and time.time() - _nho["luc"] < 600:
            return _nho["d"]
        if not ep and time.time() - _nho["hong"] < 30:          # vừa hỏi hỏng: màn hình hỏi dồn nhiều chỗ thì khỏi chờ lại từng lần
            raise _loi_vua_roi()
        try:
            with _mo("ban.json", cho=15) as r:
                d = json.loads(r.read().decode("utf-8"))
            if not re.fullmatch(r"[0-9a-f]{40}", str(d.get("commit") or "")) or not isinstance(d.get("goi"), list):
                raise LoiKho("Kho mã trả lời lạ. Thử lại sau ít phút.")
            _nho.update(luc=time.time(), d=d, loi="", khoa=False, hong=0.0)
            _ghi(THU_MUC / "ban.json", d)
        except (LoiKho, ValueError, OSError) as e:
            _nho.update(loi=str(e), khoa=bool(getattr(e, "khoa", False)))
            if ep or _nho["khoa"] or not (_nho["d"] or _json(THU_MUC / "ban.json").get("commit")):
                _nho["hong"] = time.time()
                raise e if isinstance(e, LoiKho) else LoiKho("Kho mã trả lời lạ. Thử lại sau ít phút.")
            _nho.update(luc=time.time() - 540, d=_nho["d"] or _json(THU_MUC / "ban.json"))        # một phút nữa hỏi lại
        return _nho["d"]


def _loi_vua_roi() -> LoiKho:
    e = LoiKho(_nho["loi"] or "Chưa vào được tisaagent.com. Kiểm tra mạng rồi thử lại.")
    e.khoa = bool(_nho["khoa"])
    return e


def cu_qua(giay: float) -> bool:
    """Lần hỏi web gần nhất đã quá `giay` giây."""
    return time.time() - _nho["luc"] > giay


def _github(ten: str, ep: bool = False):
    """Một tệp chữ trên kho GitHub (chỉ dòng học viên cũ, khi kho còn mở). None: kho đã đóng hoặc mất mạng, nửa giờ sau mới thử lại."""
    c = _gh.get(ten)
    if c and time.time() - c[0] < (600 if c[1] is not None else 1800) and not (ep and c[1] is not None):
        return c[1]
    try:
        with urllib.request.urlopen(urllib.request.Request(f"{KHO_CU_RAW}/{ten}", headers={"user-agent": "TISA-BOT"}), timeout=8) as r:
            t = r.read().decode("utf-8") if r.status == 200 else None
    except (OSError, ValueError):
        t = None
    _gh[ten] = (time.time(), t)
    return t


def _tu_github(ep: bool = False) -> str:
    """Số bản trên kho GitHub nếu nơi đó mới hơn tisaagent.com, hoặc tisaagent.com không trả lời. "" là dùng tisaagent.com."""
    if he_moi() or os.getenv("TISA_MA_CAI"):
        return ""
    web = ""
    try:
        web = str(ban(ep).get("version") or "")
    except LoiKho as e:
        if e.khoa:
            return ""
    g = (_github("VERSION", ep) or "").strip()
    return g if re.fullmatch(r"\d+(\.\d+)+", g) and _so(g) > _so(web) else ""


def doc(ten: str, ep: bool = False) -> tuple:
    """(nội dung, lỗi) của VERSION, CHANGELOG.md, CHANGELOG.en.md, ANNOUNCEMENTS.json bản mới nhất."""
    if _tu_github(ep):
        t = _github(ten)
        if t is not None:
            return t, None
    try:
        t = (ban().get("tep") or {}).get(ten) if not he_moi() else (ban(ep).get("tep") or {}).get(ten)
        return (t, _nho["loi"] or None) if t is not None else (None, "Kho mã chưa có " + ten)
    except LoiKho as e:
        return None, str(e)


def ten_ban() -> dict:
    """{số bản: tên V} của bản mới nhất, để màn hình ghi V6.39 thay vì 0.900.39."""
    try:
        t = doc("TISA_BAN.json")[0]
        if t:
            return dict(json.loads(t).get("ban") or {})
        b = ban()
        return {b["version"]: str(b["ban"])} if b.get("ban") else {}
    except (LoiKho, ValueError, KeyError, AttributeError):
        return {}


def chung(ten: str):
    """Một tệp công khai của tisaagent.com (danh sách máy chủ của Học Viện, công cụ đồng bộ). Không được thì lấy ở GitHub. None: không lấy được."""
    try:
        with urllib.request.urlopen(urllib.request.Request(f"{cong()}/cong-cu/{ten}", headers={"user-agent": "TISA-BOT"}), timeout=12) as r:
            return r.read().decode("utf-8")
    except (OSError, ValueError):
        return _github({"tisa_kich_hoat.json": "server/tisa_kich_hoat.json", "tisa_sync.py": "tools/tisa-sync/tisa_sync.py"}.get(ten, ten))


# ------------------------------------------------------------------ tải gói
def _co_commit(sha: str) -> bool:
    """Có commit đó và nó nằm trên một nhánh hay mốc của máy (điều kiện để git nhận gói)."""
    return git("cat-file", "-e", sha + "^{commit}", cho=60, tai_cho=True).returncode == 0 and bool(git("for-each-ref", "--contains", sha, "--count=1", "--format=%(refname)", cho=120).stdout.strip())


def tai(g: dict, bao=None) -> Path:
    """Tải một gói, đứt mạng thì tải tiếp, đúng dấu mới nhận. Đã có sẵn đúng thì dùng luôn."""
    THU_MUC.mkdir(parents=True, exist_ok=True)
    dich, dang = THU_MUC / g["ten"], THU_MUC / (g["ten"] + ".dang-tai")
    if dich.exists() and dich.stat().st_size == g["co"] and _bam(dich) == g["sha256"]:
        return dich
    loi = None
    for lan in range(6):
        tu = dang.stat().st_size if dang.exists() else 0
        if tu > g["co"]:
            dang.unlink()
            tu = 0
        if tu < g["co"]:
            try:
                with _mo(g["ten"], tu) as r, open(dang, "ab" if tu and r.status == 206 else "wb") as f:
                    da = tu if r.status == 206 else 0
                    while True:
                        k = r.read(1 << 18)
                        if not k:
                            break
                        f.write(k)
                        da += len(k)
                        if bao:
                            bao(da, g["co"])
            except urllib.error.HTTPError:
                dang.unlink(missing_ok=True)
                continue
            except LoiKho as e:
                if e.khoa:
                    raise
                loi = e
                time.sleep(min(20, 2 ** lan))
                continue
            except OSError:
                loi = LoiKho("Mạng bị ngắt giữa chừng. Bấm lại để tải tiếp.")
                time.sleep(min(20, 2 ** lan))
                continue
        if dang.stat().st_size == g["co"]:
            if _bam(dang) == g["sha256"]:
                os.replace(dang, dich)
                return dich
            dang.unlink()
            loi = LoiKho("Gói tải về bị hỏng, chưa dùng.")
    raise loi or LoiKho("Chưa tải được bản mới. Thử lại sau ít phút.")


def _bam(p: Path) -> str:
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for k in iter(lambda: f.read(1 << 20), b""):
            h.update(k)
    return h.hexdigest()


def chuan_bi(bao=None) -> dict:
    """Tải sẵn phần thêm từ bản đang có tới bản mới nhất và ghi NGUON cho bộ cập nhật. Chưa đụng gì tới mã đang chạy.
    Dòng học viên cũ mà tisaagent.com chưa đưa được bản mới, trong khi kho GitHub còn mở và có: ghi NGUON trỏ về GitHub, cập nhật như trước."""
    with _khoa:
        if he_moi() or os.getenv("TISA_MA_CAI"):
            return _chuan_bi_web(bao)
        g = _tu_github(ep=True)
        if not g:
            try:
                return _chuan_bi_web(bao)
            except LoiKho as e:
                g = "" if e.khoa else (_github("VERSION") or "").strip()
                if not g or _so(g) <= _so(ban_may()):
                    raise
        d = {"tep": KHO_CU, "github": True, "commit": "", "version": g, "ban": "", "luc": time.time()}
        _ghi(NGUON, d)
        return d


def _chuan_bi_web(bao=None) -> dict:
    b = ban(ep=True)
    them = sorted((g for g in b["goi"] if not g.get("goc")), key=lambda g: g["co"])
    g = next((g for g in them if all(_co_commit(x) for x in g.get("can") or [])), None)
    if not g:
        if not them:
            raise LoiKho("Kho mã chưa có gói cập nhật.")
        g = them[-1]                                 # gói tính từ bản gốc chung
        _lay_goc(b, g["can"], bao)
    p = tai(g, bao)
    x = git("bundle", "verify", str(p), cho=300)
    if x.returncode != 0:
        raise LoiKho("Gói bản mới không khớp với mã trên máy: " + (x.stderr or x.stdout).strip()[-200:])
    _du_tep(b, p, bao)
    d = {"tep": str(p), "commit": b["commit"], "version": b["version"], "ban": b["ban"], "luc": time.time()}
    _ghi(NGUON, d)
    for cu in THU_MUC.glob("*.bundle"):               # gói các bản trước không cần nữa
        if cu != p:
            cu.unlink(missing_ok=True)
    return d


def _la_ban_thieu() -> bool:
    """Bộ cài tải kiểu rút gọn (--filter=blob:none): máy chỉ có nội dung các bản từng dùng, thiếu tệp nào thì git tự đi lấy ở GitHub."""
    return bool(git("config", "--get-regexp", r"^(remote\..*\.promisor|extensions\.partialclone)$", cho=30).stdout.strip())


def _thieu(commit: str) -> list:
    """Các tệp của bản mới mà máy chưa có nội dung. Không cho git tự đi lấy."""
    cay = git("ls-tree", "-r", "--full-tree", commit, cho=120)
    if cay.returncode != 0:
        return ["?"]
    ma = sorted({d.split()[2] for d in cay.stdout.splitlines() if d.split()[1:2] == ["blob"]})
    r = git("cat-file", "--batch-check", cho=600, vao="\n".join(ma) + "\n", tai_cho=True)
    return [d.split()[0] for d in r.stdout.splitlines() if d.endswith(" missing")] if r.returncode == 0 else ["?"]


def _du_tep(b: dict, goi: Path, bao=None) -> None:
    """Máy cài kiểu rút gọn: mở gói ra xem bản mới có đủ nội dung chưa. Thiếu thì tải trọn gói gốc, để lúc hòa trộn không còn phải hỏi GitHub."""
    if not _la_ban_thieu():
        return
    if git("bundle", "unbundle", str(goi)).returncode != 0:
        raise LoiKho("Chưa mở được gói bản mới. Máy còn đủ chỗ trống không?")
    if not _thieu(b["commit"]):
        return
    g = next((g for g in b["goi"] if g.get("goc")), None)
    if g:
        git("bundle", "unbundle", str(tai(g, bao)))
    if _thieu(b["commit"]):
        raise LoiKho("Mã trên máy thiếu tệp nên chưa nhận được bản mới. Nhắn Học Viện TISA để được giúp.")


def _lay_goc(b: dict, can: list, bao=None) -> None:
    """Máy chưa có bản gốc chung (bản cũ hơn V5.09): lấy từ kho GitHub nếu còn mở, không được thì tải trọn gói gốc."""
    if git("fetch", "-q", KHO_CU, "+refs/heads/main:" + REF_CU).returncode == 0 and all(_co_commit(x) for x in can):
        return
    g = next((g for g in b["goi"] if g.get("goc")), None)
    if not g:
        raise LoiKho("Chưa lấy được mã gốc. Thử lại sau ít phút.")
    p = tai(g, bao)
    r = git("fetch", "-q", str(p), "+refs/heads/main:" + REF_CU)
    if r.returncode != 0 or not all(_co_commit(x) for x in can):
        raise LoiKho("Chưa nạp được mã gốc: " + r.stderr.strip()[-200:])


def nguon() -> str:
    """Cho updater.release_source(): đường dẫn gói mã, hoặc địa chỉ kho GitHub. Đã tải sẵn trong 6 giờ thì dùng luôn, chưa có thì tải."""
    for lan in range(2):
        d = _json(NGUON)
        if d.get("tep") and time.time() - float(d.get("luc") or 0) < 6 * 3600 and (d.get("github") or Path(d["tep"]).is_file()):
            return str(d["tep"])
        if lan:
            break
        try:
            chuan_bi()
        except (LoiKho, OSError, subprocess.SubprocessError) as e:
            print(f"[kho mã] {e}", file=sys.stderr)
            break
    return str(THU_MUC / "chua-tai-duoc-ban-moi.bundle")        # git báo không đọc được, bộ cập nhật giữ nguyên bản cũ


def github_mo() -> bool:
    """Kho GitHub của dòng học viên cũ còn mở không. Lệnh cài máy mới của dòng đó tải thẳng từ GitHub, kho đóng thì lệnh không chạy được."""
    return _github("VERSION") is not None


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    try:
        if sys.argv[1:] == ["tai"]:
            print(json.dumps(chuan_bi(lambda a, b: print(f"\r{a * 100 // b}%", end="", flush=True)), ensure_ascii=False))
        else:
            x = ban(ep=True)
            print(x["ban"], x["version"], x["commit"][:10], [(g["ten"], g["co"]) for g in x["goi"]])
    except LoiKho as e:
        sys.exit(str(e))
