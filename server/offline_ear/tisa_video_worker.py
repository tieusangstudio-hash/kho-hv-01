"""Nghe lời nói có mốc giây TỪNG TỪ cho Trình dựng video (tisa_video_nghe.py gọi ở tiến trình riêng, máy chủ không import).

Trước 28/12/2026 phần này là sửa đổi riêng trong worker.py (cờ --words). Bản cập nhật ngày 08/12 thay worker.py nên cờ đó mất,
mọi việc cần nghe lời (AI tự edit, phụ đề, cắt gọt lời) báo "worker.py: ... [audio]". Nay nằm ở tệp riêng nên không mất theo nữa.

Đọc WAV 16 kHz mono 16 bit bằng thư viện chuẩn: PyAV 19 (pip tải về cùng faster-whisper 1.2.1) làm hỏng phần giải mã của nó.
Dòng JSON cuối ở stdout là kết quả: {"ok", "text", "words": [{"w", "a", "b"}]}.
"""
import argparse
import json
import os
import sys
import wave
from pathlib import Path

# Tên riêng hay bị nghe nhầm ("TISA Agent" thành "T-Support"): nhắc trước cho bộ nghe.
TU_RIENG = "TISA Agent, AI Agent"


def chon_mo_hinh(ten):
    """Bản lớn large-v3-turbo nghe tiếng Việt đúng hơn và trên máy này còn nhanh hơn bản small: có sẵn trong kho mô hình thì dùng.
    Chỉ nhận tệp THẬT, lối tắt trỏ vào chỗ trống (mô hình đã bị xoá) thì bỏ qua. TISA_VIDEO_WHISPER chỉ định thư mục khác."""
    ds = [Path(os.environ["TISA_VIDEO_WHISPER"])] if os.getenv("TISA_VIDEO_WHISPER") else []
    ds += sorted((Path.home() / ".cache/huggingface/hub").glob("models--*--faster-whisper-large-v3-turbo/snapshots/*"))
    for d in ds:
        if (d / "model.bin").is_file() and (d / "tokenizer.json").is_file():
            return str(d)
    return ten


def noi(**kw):
    print(json.dumps(kw, ensure_ascii=False), flush=True)


def main(argv=None):
    p = argparse.ArgumentParser()
    p.add_argument("--lib", required=True)
    p.add_argument("--model", required=True, help="tên mô hình dự phòng nằm trong --model-dir")
    p.add_argument("--model-dir", default="")
    p.add_argument("--lang", default="")
    p.add_argument("--threads", type=int, default=0)
    p.add_argument("--hotwords", default="", help="tên riêng của dự án (người nói, thương hiệu), cách nhau bằng dấu phẩy")
    p.add_argument("audio")
    a = p.parse_args(argv)
    try:
        try:
            os.nice(10)
        except (AttributeError, OSError):
            pass
        sys.path.insert(0, a.lib)
        import numpy as np
        from faster_whisper import WhisperModel
        with wave.open(a.audio, "rb") as w:
            if w.getframerate() != 16000 or w.getnchannels() != 1 or w.getsampwidth() != 2:
                raise ValueError("cần WAV 16 kHz mono 16 bit")
            tieng = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
        m = WhisperModel(chon_mo_hinh(a.model), device="cpu", compute_type="int8", download_root=a.model_dir or None, cpu_threads=a.threads or 0)
        doan, _tt = m.transcribe(tieng, language=a.lang or None, vad_filter=True, beam_size=5, word_timestamps=True,
                                 hotwords=", ".join(x for x in (TU_RIENG, a.hotwords) if x))
        doan = list(doan)
        tu = [{"w": (w.word or "").strip(), "a": round(float(w.start), 3), "b": round(float(w.end), 3)}
              for s in doan for w in (s.words or []) if (w.word or "").strip()]
        noi(ok=True, text=" ".join(s.text.strip() for s in doan if (s.text or "").strip()), words=tu)
        return 0
    except Exception as e:      # noqa: BLE001 - bên gọi đọc dòng JSON, không đọc traceback
        noi(ok=False, error=("%s: %s" % (type(e).__name__, e))[:300])
        return 1


if __name__ == "__main__":
    sys.exit(main())
