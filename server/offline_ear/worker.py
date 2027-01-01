"""Offline Whisper worker (0.435.0). Run by `server/local_stt.py` as a separate process, never imported by the server.

Lives in its own folder on purpose: Python puts the script's folder first on `sys.path`, and `server/` holds modules
whose names could shadow a library faster-whisper needs. Here the only neighbour is this file.

Two modes; the LAST stdout line is the JSON result (install also prints plain progress lines):
  --install   pip-install faster-whisper into --lib, then download --model into --model-dir
  <audio>     transcribe one audio file with the downloaded model
"""
import argparse
import json
import os
import subprocess
import sys

PACKAGE = "faster-whisper>=1.1,<2"


def say(**kw):
    print(json.dumps(kw, ensure_ascii=False), flush=True)


def load(lib, model, model_dir, threads=0):
    sys.path.insert(0, lib)
    from faster_whisper import WhisperModel
    return WhisperModel(model, device="cpu", compute_type="int8", download_root=model_dir, cpu_threads=threads or 0)


def install(lib, model, model_dir):
    os.makedirs(lib, exist_ok=True)
    os.makedirs(model_dir, exist_ok=True)
    print("Installing " + PACKAGE + " ...", flush=True)
    code = subprocess.call([sys.executable, "-m", "pip", "install", "--no-cache-dir", "--disable-pip-version-check",
                            "--upgrade", "--target", lib, PACKAGE])
    if code != 0:
        say(ok=False, error=f"pip exited with code {code}")
        return 1
    print("Downloading the Whisper model " + model + " ...", flush=True)
    load(lib, model, model_dir)
    say(ok=True)
    return 0


def decode(path):
    """Audio file -> 16 kHz mono float32, read with PyAV directly. faster-whisper 1.2.1 still passes PyAV an argument
    (`metadata_errors`) that PyAV 19 removed, so its own decoder raises TypeError on every file."""
    import av
    import numpy as np
    parts = []
    rs = av.AudioResampler(format="s16", layout="mono", rate=16000)
    with av.open(path, mode="r") as c:
        for frame in c.decode(audio=0):
            parts += [r.to_ndarray().reshape(-1) for r in rs.resample(frame)]
        parts += [r.to_ndarray().reshape(-1) for r in rs.resample(None)]
    return np.concatenate(parts).astype(np.float32) / 32768.0 if parts else np.zeros(0, dtype=np.float32)


def transcribe(lib, model, model_dir, path, lang, threads):
    # 0.444.4: lower priority than the TISA Agent server, so a long clip never makes the dashboard or /health wait.
    try:
        os.nice(10)
    except (AttributeError, OSError):
        pass
    m = load(lib, model, model_dir, threads)
    try:
        segments, info = m.transcribe(path, language=lang or None, vad_filter=True, beam_size=5)
    except TypeError:
        segments, info = m.transcribe(decode(path), language=lang or None, vad_filter=True, beam_size=5)
    text = " ".join(s.text.strip() for s in segments if s.text and s.text.strip())
    say(ok=True, text=text, language=getattr(info, "language", "") or "")
    return 0


def main(argv=None):
    p = argparse.ArgumentParser()
    p.add_argument("--lib", required=True)
    p.add_argument("--model", required=True)
    p.add_argument("--model-dir", required=True)
    p.add_argument("--install", action="store_true")
    p.add_argument("--lang", default="")
    p.add_argument("--threads", type=int, default=0)
    p.add_argument("--words", action="store_true")
    p.add_argument("audio", nargs="?")
    a = p.parse_args(argv)
    if a.words:      # Trình dựng video gọi kiểu cũ (trước 28/12/2026): chuyển sang tệp riêng của nó
        import tisa_video_worker
        return tisa_video_worker.main(["--lib", a.lib, "--model", a.model, "--model-dir", a.model_dir, "--lang", a.lang,
                                       "--threads", str(a.threads), a.audio])
    try:
        if a.install:
            return install(a.lib, a.model, a.model_dir)
        return transcribe(a.lib, a.model, a.model_dir, a.audio, a.lang, a.threads)
    except Exception as e:      # noqa: BLE001 - the caller reads the JSON line, not a traceback
        say(ok=False, error=f"{type(e).__name__}: {e}"[:300])
        return 1


if __name__ == "__main__":
    sys.exit(main())
