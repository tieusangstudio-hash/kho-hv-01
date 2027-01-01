"""Cập nhật bị ngắt giữa chừng (tắt máy, mất điện, bộ cập nhật bị tắt) thì tự thu xếp khi TISA Agent bật lại.

Bộ cập nhật (updater.py) ghi nhịp vào tệp update_nhip mỗi hai giây và xoá tệp đó khi xong. Lúc bật lên mà sổ còn ghi đang cập nhật dở, tệp
nhịp còn đó nhưng không ai ghi nữa, nghĩa là bộ cập nhật đã chết: gọi nó chạy lại với --hoan-tat. Bản mới đã cài xong và chạy yên thì nhận,
còn lại đều quay về bản cũ. Cập nhật bình thường thì nhịp vẫn đập, ở đây không làm gì.

Nạp ở đầu main.py, trước các thư viện ngoài: bản mới cài thiếu thư viện thì main.py chết ngay lúc nạp, nên phải gác trước đó. Chỉ dùng stdlib."""
import json
import os
import subprocess
import sys
import threading
import time
from pathlib import Path

GOC = Path(__file__).resolve().parent.parent
DO_DANG = ("pulling", "installing", "restarting", "health_check", "rolling_back")
IM_QUA_S = 20            # nhịp hai giây một lần: im 20 giây là đã chết


def _thu_muc() -> Path:
    d = os.getenv("TISA_STATE_DIR")
    return Path(d).expanduser() if d else GOC / "server"


def _so(d: Path) -> dict:
    try:
        j = json.loads((d / "update_state.json").read_text(encoding="utf-8"))
        return j if isinstance(j, dict) else {}
    except (OSError, ValueError):
        return {}


def _im_bao_lau(d: Path):
    """Nhịp đã im bao nhiêu giây. None: không có tệp nhịp (không có lượt nào đang dở)."""
    try:
        return max(0.0, time.time() - float((d / "update_nhip").read_text(encoding="utf-8").strip() or 0))
    except OSError:
        return None
    except ValueError:
        return 0.0           # đang ghi dở


def bi_ngat(d: Path, cho=time.sleep) -> bool:
    st = _so(d)
    if st.get("phase") not in DO_DANG or st.get("result") or not st.get("old_sha") or not (GOC / ".git").exists():
        return False
    im = _im_bao_lau(d)
    if im is None or im < IM_QUA_S:
        return False
    cho(6)                   # máy vừa ngủ dậy: cả hai bên cùng đứng, chờ xem bộ cập nhật có đập nhịp tiếp không
    im = _im_bao_lau(d)
    return im is not None and im >= IM_QUA_S


def _goi_thu_xep(d: Path, cong: int) -> bool:
    st = _so(d)
    dau = str(time.time())
    (d / "update_nhip").write_text(dau, encoding="utf-8")       # nhận việc: lần bật kế tiếp thấy nhịp mới thì không gọi thêm
    args = [sys.executable, str(GOC / "server" / "updater.py"), "--hoan-tat", "--old-sha", str(st["old_sha"]),
            "--old-version", str(st.get("old_version") or ""), "--target", str(st.get("target_version") or ""),
            "--port", str(cong), "--server-pid", str(os.getpid())]
    print("[tisa_tu_lui] lượt cập nhật trước bị ngắt giữa chừng, đang thu xếp", flush=True)
    kieu = {"creationflags": 0x00000008 | 0x00000200} if sys.platform == "win32" else {"start_new_session": True}
    subprocess.Popen(args, cwd=str(GOC), stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, **kieu)   # noqa: TISA_CONSOLE
    # VPS: bộ thu xếp phải kịp tách khỏi dịch vụ trước khi main.py nạp tiếp (bản mới thiếu thư viện thì main.py tắt ngay, kéo theo nó).
    for _ in range(16):
        time.sleep(.5)
        try:
            if (d / "update_nhip").read_text(encoding="utf-8").strip() not in ("", dau):
                break
        except OSError:
            break
    return True


def luc_khoi_dong(chay) -> bool:
    """True khi vừa gọi bộ cập nhật thu xếp lượt dở. chay: (host, cổng) từ port_guard.server_launch, None khi chỉ là bài kiểm nạp main."""
    if not chay:
        return False
    cong = chay[1]
    d = _thu_muc()
    if _so(d).get("phase") not in DO_DANG or _im_bao_lau(d) is None:
        return False
    if bi_ngat(d):
        return _goi_thu_xep(d, cong)

    def canh():              # nhịp còn mới: có thể đang cập nhật thật, hoặc máy vừa bật lại rất nhanh. Chờ cho rõ.
        het = time.time() + 900
        while time.time() < het:
            time.sleep(10)
            if _im_bao_lau(d) is None:
                return
            if bi_ngat(d):
                _goi_thu_xep(d, cong)
                return
    threading.Thread(target=canh, daemon=True, name="tisa-tu-lui").start()
    return False
