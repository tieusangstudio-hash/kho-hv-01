"""Bộ nghe lời nói (faster-whisper) cho các script dựng video.

Máy đã có bộ nghe offline của TISA Agent (VPS tự tải sẵn, hoặc đã bấm Cài bộ nghe) thì dùng luôn thư viện và mô hình đó, khỏi tải lại khoảng 1 GB.
Không có thì dùng faster-whisper cài bằng pip như thường.
"""
import importlib
import os
import sys
from pathlib import Path


def _kho():
    """Các chỗ TISA Agent đặt bộ nghe: lib/ là thư viện, models/ là mô hình."""
    ds = [os.environ.get("TISA_BO_NGHE"), os.path.join(os.environ["TISA_STATE_DIR"], "local-ear") if os.environ.get("TISA_STATE_DIR") else None]
    ds += [str(p / "server" / "local-ear") for p in list(Path(sys.executable).parents)[:4]]      # <TISA Agent>/.venv/bin/python
    ds += [str(Path.home() / "TISABot" / "server" / "local-ear"), "/opt/TISABot/server/local-ear", "/data/local-ear"]
    return [Path(d) for d in dict.fromkeys(x for x in ds if x) if os.path.isdir(d)]


def san_sang(mon="faster_whisper"):
    """True nếu nạp được `mon` (faster_whisper, hay onnxruntime đi kèm nó). Thư viện của TISA Agent đứng cuối sys.path nên không thay gói nào máy đang có."""
    try:
        importlib.import_module(mon)
        return True
    except ImportError:
        pass
    for k in _kho():
        lib = str(k / "lib")
        if lib in sys.path or not os.path.isdir(os.path.join(lib, mon)):
            continue
        sys.path.append(lib)
        importlib.invalidate_caches()
        try:
            importlib.import_module(mon)
            return True
        except Exception:  # noqa: BLE001 - thư viện của bản Python khác: bỏ, coi như chưa có
            sys.path.remove(lib)
            for m in [m for m in sys.modules if m.split(".")[0] in ("faster_whisper", "ctranslate2", "onnxruntime", "av", "tokenizers", "huggingface_hub")]:
                sys.modules.pop(m, None)
    return False


def co_mo_hinh(ten="small"):
    """Thư mục chứa mô hình đã tải sẵn, hoặc None (faster-whisper sẽ tự tải về chỗ mặc định)."""
    for k in _kho():
        for d in (k / "models").glob("models--*faster-whisper-" + ten):
            if any(p.is_file() for p in d.rglob("model.bin")):
                return str(k / "models")
    return None


def _may_nho():
    """VPS Linux dưới 6 GB bộ nhớ (tính cả giới hạn đặt cho Docker)."""
    if not sys.platform.startswith("linux"):
        return False
    try:
        gb = os.sysconf("SC_PAGE_SIZE") * os.sysconf("SC_PHYS_PAGES") / 1024 ** 3
    except (AttributeError, ValueError, OSError):
        return False
    try:
        gb = min(gb, int(Path("/sys/fs/cgroup/memory.max").read_text()) / 1024 ** 3)
    except (OSError, ValueError):
        pass
    return gb < 5.5


def vua_suc(ten):
    """Mô hình lớn cần nhiều bộ nhớ: VPS nhỏ thì dùng bản small đã có sẵn, khỏi tải 1,6 GB rồi hết bộ nhớ giữa chừng."""
    return "small" if ten != "small" and _may_nho() and co_mo_hinh("small") else ten


def mo(ten="small", device="cpu", compute_type="auto", **kw):
    if not san_sang():
        raise ImportError("Chưa có bộ nghe faster-whisper")
    from faster_whisper import WhisperModel
    if compute_type == "auto" and device == "cpu" and _may_nho():
        compute_type = "int8"       # nhẹ bộ nhớ nhất, cùng kiểu với bộ nghe của TISA Agent
    kho = None if os.path.isdir(ten) else co_mo_hinh(ten)
    if kho:
        kw["download_root"] = kho
    return WhisperModel(ten, device=device, compute_type=compute_type, **kw)


def _doc(path):
    """Tệp tiếng hoặc video -> 16 kHz một kênh. faster-whisper 1.2.1 gọi PyAV kiểu cũ, PyAV 19 bỏ kiểu đó nên phần đọc tệp của nó báo lỗi."""
    import av
    import numpy as np
    ra = []
    rs = av.AudioResampler(format="s16", layout="mono", rate=16000)
    with av.open(str(path), mode="r") as c:
        for khung in c.decode(audio=0):
            ra += [r.to_ndarray().reshape(-1) for r in rs.resample(khung)]
        ra += [r.to_ndarray().reshape(-1) for r in rs.resample(None)]
    return np.concatenate(ra).astype(np.float32) / 32768.0 if ra else np.zeros(0, dtype=np.float32)


def nghe(model, path, **kw):
    """Như model.transcribe, tự đọc tệp khi bản PyAV trên máy mới hơn faster-whisper."""
    try:
        return model.transcribe(path if not isinstance(path, Path) else str(path), **kw)
    except TypeError:
        if not isinstance(path, (str, Path)):
            raise
        return model.transcribe(_doc(path), **kw)
