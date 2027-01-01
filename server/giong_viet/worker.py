"""Máy đọc giọng Việt (VieNeu-TTS v3 Turbo, giấy phép Apache-2.0). Chạy bởi `server/tisa_giong_viet.py` như một tiến trình riêng,
không bao giờ nạp vào máy chủ: mô hình chiếm chừng 1,5 GB bộ nhớ và thư viện của nó không được đụng thư viện của TISA Agent.

Ba việc:
  --install   tải thư viện (pip, chỉ bản dựng sẵn) và mô hình (kiểm mã SHA-256, đứt mạng thì tải tiếp chỗ dở)
  --do        đọc thử một câu, báo máy này đọc nhanh hay chậm
  --serve     nạp một lần rồi ngồi chờ: nhận từng câu qua stdin, trả tiếng mp3 từng khúc qua stdout

Khung stdout của --serve: 4 byte độ dài + JSON {"id", "loai", "n"} + n byte tiếng.
"""
import argparse
import hashlib
import json
import os
import queue
import subprocess
import sys
import threading
import time
import types
import urllib.request

SR = 48000
THU_VIEN = ["onnxruntime>=1.20,<2", "numpy>=1.26,<3", "sea-g2p==0.13.1", "lameenc>=1.7,<2", "PyYAML>=6,<7"]
THU_VIEN_LE = ["tokenizers==0.23.3", "vieneu==3.9.2"]       # cài không kéo theo gradio, librosa, huggingface_hub
KHO = "https://huggingface.co/{kho}/resolve/{ban}/{tep}"
_V, _VB = "pnnbao-ump/VieNeu-TTS-v3-Turbo", "b5daee790bf7f94da74232259b4d8388dd2b80a7"
_C, _CB = "OpenMOSS-Team/MOSS-Audio-Tokenizer-Nano-ONNX", "ceff0d0749bfb3fa2d61149794ec6feef0d1e1ae"
# (thư mục, tên, kho, bản ghim, đường dẫn trong kho, số byte, sha256). Ghim bản nên máy nào cũng tải đúng một bộ giọng.
TEP = [
    ("mo_hinh", "vieneu_prefill.onnx", _V, _VB, "onnx_update/vieneu_prefill.onnx", 324499,
     "27f8b064f6b57b5448e95d095f1959588c005d614678045c2b97ecccf3b7a0f7"),
    ("mo_hinh", "vieneu_decode_step.onnx", _V, _VB, "onnx_update/vieneu_decode_step.onnx", 306134,
     "bedc379cea61ea5d616312750d95ad3924e055856662d19187a889a5edc24ceb"),
    ("mo_hinh", "vieneu_acoustic_cached.onnx", _V, _VB, "onnx_update/vieneu_acoustic_cached.onnx", 7207223,
     "f631e3387c788c3d8b9a5ac5df94952af5bc4c4d1049ff8a751e76a246fff2d4"),
    ("mo_hinh", "vieneu_backbone_shared.data", _V, _VB, "onnx_update/vieneu_backbone_shared.data", 415319040,
     "c7c072193db33d0542457e2612c7272c44c4279d1cafaf0aa4c379964911db2f"),
    ("mo_hinh", "vieneu_v3_heads.npz", _V, _VB, "onnx_update/vieneu_v3_heads.npz", 52219622,
     "fb22484baa424bbb775133a6e5f0d00d6299b2b256fbe3312a864b85b9aed01e"),
    ("mo_hinh", "config.json", _V, _VB, "onnx_update/config.json", 2152,
     "17d89d414ee302a82db7b330bf57b4cdf8541569392119c81f552178cafcb79b"),
    ("mo_hinh", "tokenizer.json", _V, _VB, "onnx_update/tokenizer.json", 22320,
     "6cc6bcbe380b8c37bd9f2514e37c5dfa3e00e122c6e3125dae5c4afe48e39158"),
    ("am_thanh", "moss_audio_tokenizer_decode_full.onnx", _C, _CB, "moss_audio_tokenizer_decode_full.onnx", 681902,
     "0fbbafe3fd4afa2a019af5c5ced204af6e2d1db044fa40f021525d2aee95b4ac"),
    ("am_thanh", "moss_audio_tokenizer_decode_shared.data", _C, _CB, "moss_audio_tokenizer_decode_shared.data", 44198912,
     "e69d52e0f4e84ca27850557ee54face46632d3a5a16c89bd246c7c408466dcad"),
    ("am_thanh", "moss_audio_tokenizer_decode_step.onnx", _C, _CB, "moss_audio_tokenizer_decode_step.onnx", 351400,
     "9527c86a29e1837edec1f74db57d5eeaadb3a715af3382703566460afed25855"),
    ("am_thanh", "codec_browser_onnx_meta.json", _C, _CB, "codec_browser_onnx_meta.json", 17036,
     "3e291c883bb7d11ff2fe8e964e3e495519760358859f35c951254c7741592731"),
]
# Bản nhẹ (int8 do chính tác giả phát hành, 01/01/2027) cho máy chủ ít bộ nhớ hoặc đọc không kịp: cần khoảng 700 MB thay vì 1,4 GB, nhanh hơn
# chừng 1,5 lần. Đo trên ba đời máy chủ: nghe chép lại sai 4 trên 237 chữ, bản đủ sai 2.
TEP_NHE = [
    ("mo_hinh_nhe", "vieneu_prefill.onnx", _V, _VB, "onnx_int8/vieneu_prefill.onnx", 1090823,
     "c6a80dabf67c820de798f8deb7d4e0f37d81b5d76e33fbe20ab5a67f2d371f4e"),
    ("mo_hinh_nhe", "vieneu_decode_step.onnx", _V, _VB, "onnx_int8/vieneu_decode_step.onnx", 1062040,
     "2c5b30bd8ccb751c58d651f44c074df10c4113efd08719adaa8e3dec6a6ce2ca"),
    ("mo_hinh_nhe", "vieneu_acoustic_cached.onnx", _V, _VB, "onnx_int8/vieneu_acoustic_cached.onnx", 7207223,
     "f631e3387c788c3d8b9a5ac5df94952af5bc4c4d1049ff8a751e76a246fff2d4"),
    ("mo_hinh_nhe", "vieneu_backbone_shared.data", _V, _VB, "onnx_int8/vieneu_backbone_shared.data", 103891968,
     "bb683925f7c8d826fadca4f8a0252ae4d5fc5b7837c14f6857e18f4c6666588d"),
    ("mo_hinh_nhe", "vieneu_v3_heads.npz", _V, _VB, "onnx_int8/vieneu_v3_heads.npz", 52219622,
     "fb22484baa424bbb775133a6e5f0d00d6299b2b256fbe3312a864b85b9aed01e"),
    ("mo_hinh_nhe", "config.json", _V, _VB, "onnx_int8/config.json", 2152,
     "a9f8d9c4b4736448ab355d1a98cfe48f5e39aecf2916c37b0806c228612e9a2d"),
    ("mo_hinh_nhe", "tokenizer.json", _V, _VB, "onnx_int8/tokenizer.json", 22320,
     "6cc6bcbe380b8c37bd9f2514e37c5dfa3e00e122c6e3125dae5c4afe48e39158"),
] + [t for t in TEP if t[0] == "am_thanh"]
CAU_DO = "Dạ em chào anh chị, hôm nay em đọc thử một câu để xem máy mình đọc nhanh hay chậm ạ."


def noi(**kw):
    print(json.dumps(kw, ensure_ascii=False), flush=True)


# ---------------------------------------------------------------- cài
def _sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for k in iter(lambda: f.read(1 << 20), b""):
            h.update(k)
    return h.hexdigest()


def _tai(url, dich, can, sha, bao):
    """Tải một tệp vào `dich`.phan, đứt thì nối tiếp, đúng mã mới đổi tên thành tệp thật."""
    if os.path.isfile(dich) and os.path.getsize(dich) == can:
        bao(can)
        return
    phan, loi = dich + ".phan", None
    for lan in range(6):
        co = os.path.getsize(phan) if os.path.exists(phan) else 0
        if co > can:
            os.remove(phan)
            co = 0
        try:
            if co < can:
                yc = urllib.request.Request(url, headers={"User-Agent": "tisa-bot", **({"Range": f"bytes={co}-"} if co else {})})
                with urllib.request.urlopen(yc, timeout=60) as r:
                    if co and r.status != 206:
                        co = 0
                    with open(phan, "ab" if co else "wb") as f:
                        while True:
                            k = r.read(1 << 18)
                            if not k:
                                break
                            f.write(k)
                            co += len(k)
                            bao(co)
            if os.path.getsize(phan) == can and _sha(phan) == sha:
                os.replace(phan, dich)
                return
            if os.path.getsize(phan) >= can:
                os.remove(phan)
            loi = RuntimeError("tệp tải về không đúng mã kiểm")
        except Exception as e:      # noqa: BLE001 - mạng chập chờn: chờ rồi tải tiếp
            loi = e
        time.sleep(min(30, 2 ** lan * 2))
    raise loi or RuntimeError("tải không được")


def _pip(goc, them, cac):
    lenh = [sys.executable, "-m", "pip", "install", "--no-cache-dir", "--disable-pip-version-check", "--no-input",
            "--only-binary=:all:", "--upgrade", "--target", os.path.join(goc, "lib"), *them, *cac]
    r = subprocess.run(lenh, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, errors="replace")
    if r.returncode != 0:
        raise RuntimeError("pip: " + " ".join((r.stdout or "").split())[-240:])


def cai(goc, nhe=False):
    os.makedirs(os.path.join(goc, "lib"), exist_ok=True)
    noi(buoc="thu_vien", phan_tram=1)
    _pip(goc, [], THU_VIEN)
    _pip(goc, ["--no-deps"], THU_VIEN_LE)
    bo = TEP_NHE if nhe else TEP
    tong, xong, luc = sum(t[5] for t in bo), 0, [0.0]
    noi(buoc="mo_hinh", phan_tram=12)
    for thu_muc, ten, kho, ban, duong, can, sha in bo:
        os.makedirs(os.path.join(goc, thu_muc), exist_ok=True)

        def bao(co, truoc=xong):
            if time.time() - luc[0] > 1:
                luc[0] = time.time()
                noi(buoc="mo_hinh", phan_tram=12 + int(83 * (truoc + co) / tong))
        _tai(KHO.format(kho=kho, ban=ban, tep=duong), os.path.join(goc, thu_muc, ten), can, sha, bao)
        xong += can
    noi(buoc="thu_giong", phan_tram=96)
    kq = do(goc, nhe=nhe)
    if nhe:
        import shutil
        shutil.rmtree(os.path.join(goc, "mo_hinh"), ignore_errors=True)      # bản đủ tải trước đó đọc không kịp: trả lại hơn 400 MB ổ đĩa
    noi(ok=True, **kq)


# ---------------------------------------------------------------- nạp và đọc
class _DeDanh:
    """Bộ giải mã cả câu: máy đọc luôn đọc theo dòng nên không đụng tới. Chỉ nạp thật nếu có ngày cần."""

    def __init__(self, tao):
        self._tao, self._that = tao, None

    def __getattr__(self, ten):
        if self._that is None:
            self._that = self._tao()
        return getattr(self._that, ten)


def _nap_nhe():
    """onnxruntime trả bộ nhớ lại sau mỗi câu thay vì giữ kho riêng, và bỏ bộ giải mã không dùng."""
    import onnxruntime as ort
    goc = ort.InferenceSession
    if getattr(goc, "_tisa_nhe", False):
        return

    def mo(p, so=None, **k):
        if so is not None:
            so.enable_cpu_mem_arena = so.enable_mem_pattern = False
        return _DeDanh(lambda: goc(p, so, **k)) if "decode_full" in str(p) else goc(p, so, **k)
    mo._tisa_nhe = True
    ort.InferenceSession = mo


def nap(goc, luong=0, nhe=False):
    sys.path.insert(0, os.path.join(goc, "lib"))
    # Gói vieneu nạp huggingface_hub ngay dòng đầu dù mọi tệp đã nằm trên máy. Thay bằng cái vỏ: khỏi cài thêm, khỏi gọi ra mạng.
    vo = types.ModuleType("huggingface_hub")

    def _khong(*_a, **_k):
        raise RuntimeError("offline")
    vo.hf_hub_download = vo.snapshot_download = _khong
    sys.modules["huggingface_hub"] = vo
    if nhe:
        _nap_nhe()
    from vieneu._v3_turbo_engine import onnx_runtime_lite as may
    from vieneu.v3turbo import V3TurboVieNeuTTS
    gm, gc = os.path.join(goc, "mo_hinh_nhe" if nhe else "mo_hinh"), os.path.join(goc, "am_thanh")
    from pathlib import Path
    may.OnnxV3LiteEngine._fetch = staticmethod(lambda kho, tep, con: Path(gc if kho == _C else gm))
    may.OnnxV3LiteEngine._load_denoiser = lambda self: None          # chỉ cần khi nhân bản giọng
    m = V3TurboVieNeuTTS(backbone_repo=gm, onnx_dir=gm, backend="onnx", device="cpu", threads=luong)
    m._apply_watermark = lambda a: a
    return m


class NhanhCham:
    """Đổi tốc độ nói mà giữ nguyên cao độ (WSOLA), chạy theo dòng. he_so 1.1 = nhanh hơn 10%."""

    def __init__(self, he_so):
        import numpy as np
        self.np, self.k = np, float(he_so)
        self.n, self.ra, self.tim = 1920, 960, 480           # khung 40 ms, chồng nửa khung, dò 10 ms mỗi bên
        self.cua = np.hanning(self.n + 1)[:-1].astype(np.float32)
        self.dem = np.zeros(0, dtype=np.float32)
        self.goc = 0                                          # vị trí tuyệt đối của dem[0]
        self.lan = 0
        self.duoi = np.zeros(self.ra, dtype=np.float32)
        self.muon = None                                      # đoạn tự nhiên nối tiếp khung vừa đặt

    def vao(self, a, het=False):
        np = self.np
        if abs(self.k - 1) < 0.01:
            return a
        self.dem = np.concatenate([self.dem, a]) if len(a) else self.dem
        kq = []
        while True:
            tam = int(self.lan * self.ra * self.k) - self.goc
            if tam + self.tim + self.n + self.ra > len(self.dem):
                break
            lay = tam
            if self.muon is not None:
                dau = max(0, tam - self.tim)
                vung = self.dem[dau:tam + self.tim + self.n]
                # Tương quan trên bản thưa (12 kHz) là đủ để khớp pha tiếng nói, nhẹ hơn 16 lần.
                v, q = vung[::4], self.muon[::4]
                tq = np.correlate(v, q, "valid")
                nl = np.sqrt(np.convolve(v * v, np.ones(len(q), dtype=np.float32), "valid") + 1e-6)
                lay = dau + int(np.argmax(tq / nl)) * 4
            khung = self.dem[lay:lay + self.n] * self.cua
            kq.append(self.duoi + khung[:self.ra])
            self.duoi = khung[self.ra:].copy()
            self.muon = self.dem[lay + self.ra:lay + self.ra + self.n].copy()
            self.lan += 1
            bo = int(self.lan * self.ra * self.k) - self.goc - self.tim - 64
            if bo > 0:
                self.dem = self.dem[bo:]
                self.goc += bo
        if het:
            tam = max(0, int(self.lan * self.ra * self.k) - self.goc)
            du = self.dem[tam:].copy()
            m = min(len(du), self.ra)
            du[:m] = du[:m] * self.cua[:m] + self.duoi[:m]
            kq.append(du)
            self.dem = self.dem[:0]
        return np.concatenate(kq) if kq else np.zeros(0, dtype=np.float32)


def doc(m, chu, giong, he_so=1.0, bo_dem=0.0):
    """Từng khúc mp3 của một câu. `bo_dem`: máy đọc sát tốc độ nghe thì gom sẵn chừng này giây tiếng rồi mới phát."""
    import lameenc
    import numpy as np
    ma = lameenc.Encoder()
    ma.set_bit_rate(96)
    ma.set_in_sample_rate(SR)
    ma.set_channels(1)
    ma.set_quality(5)
    ma.silence()
    nc = NhanhCham(he_so)
    gom, da = [], 0.0

    def nen(a):
        if not len(a):
            return b""
        dinh = float(np.max(np.abs(a)))
        if dinh > 0.97:                                       # giọng nhỏ được nâng lên thì đỉnh không bị vỡ
            a = np.tanh(a / 0.97) * 0.97 if dinh > 1.4 else a * (0.97 / dinh)
        return bytes(ma.encode((a * 32767).astype("<i2").tobytes()))
    for a in m.infer_stream(chu, voice=giong):
        a = np.asarray(a, dtype=np.float32).reshape(-1)
        b = nen(nc.vao(a))
        da += len(a) / SR
        if b:
            gom.append(b)
        if gom and da >= bo_dem:
            yield b"".join(gom)
            gom = []
    gom.append(nen(nc.vao(np.zeros(0, dtype=np.float32), het=True)))
    gom.append(bytes(ma.flush()))
    yield b"".join(gom)


def do(goc, luong=0, nhe=False):
    """Máy này đọc nhanh cỡ nào: ty_le < 1 là làm xong trước khi nghe hết."""
    t0 = time.time()
    m = nap(goc, luong, nhe)
    t1 = time.time()
    b"".join(doc(m, "Dạ em nghe đây ạ.", "Trúc Ly"))         # câu đầu còn nguội, không tính
    dai = cham = 0.0
    dau = None
    for _ in range(2):
        t = time.time()
        for a in m.infer_stream(CAU_DO, voice="Trúc Ly"):
            if dau is None:
                dau = time.time() - t
            dai += len(a) / SR
        cham += time.time() - t
    return {"ty_le": round(cham / max(dai, 0.1), 3), "nap": round(t1 - t0, 2), "tieng_dau": round(dau or 0, 2), "nhe": bool(nhe)}


def phuc_vu(goc, luong=0, nhe=False):
    ra = os.fdopen(os.dup(1), "wb", buffering=0)
    os.dup2(2, 1)                                             # thư viện có in gì ra cũng không lẫn vào dòng tiếng
    sys.stdout = sys.stderr
    if os.name == "nt":
        import msvcrt
        msvcrt.setmode(ra.fileno(), os.O_BINARY)
    khoa = threading.Lock()

    def gui(du_lieu=b"", **kw):
        d = json.dumps({**kw, "n": len(du_lieu)}, ensure_ascii=False).encode("utf-8")
        goi = len(d).to_bytes(4, "big") + d + du_lieu
        with khoa:
            while goi:
                n = ra.write(goi)
                goi = goi[n:]
    if nhe and sys.platform == "linux":
        try:                                                  # máy chủ hết bộ nhớ thì tắt máy đọc trước, đừng tắt TISA Agent hay Claude
            with open("/proc/self/oom_score_adj", "w", encoding="ascii") as f:
                f.write("800")
        except OSError:
            pass
    m = nap(goc, luong, nhe)
    b"".join(doc(m, "Dạ em nghe đây ạ.", "Trúc Ly"))
    hang, bo = queue.Queue(), set()

    def nghe():
        for dong in sys.stdin.buffer:
            try:
                v = json.loads(dong.decode("utf-8"))
            except ValueError:
                continue
            if "huy" in v:
                bo.add(v["huy"])
            else:
                hang.put(v)
        hang.put(None)                                        # máy chủ tắt thì tự tắt theo
    threading.Thread(target=nghe, daemon=True).start()
    gui(loai="san", id=0)
    while True:
        v = hang.get()
        if v is None:
            return
        i = v.get("id")
        try:
            if i not in bo:
                for b in doc(m, v["chu"], v["giong"], v.get("he_so") or 1.0, v.get("bo_dem") or 0.0):
                    if i in bo:
                        break
                    if b:
                        gui(b, loai="am", id=i)
            gui(loai="xong", id=i)
        except (BrokenPipeError, OSError):
            return
        except Exception as e:      # noqa: BLE001 - một câu hỏng không được làm sập máy đọc
            gui(loai="loi", id=i, ly_do=f"{type(e).__name__}: {e}"[:200])
        bo.discard(i)


def main(argv=None):
    p = argparse.ArgumentParser()
    p.add_argument("viec", choices=["install", "do", "serve"])
    p.add_argument("--goc", required=True)
    p.add_argument("--luong", type=int, default=0)
    p.add_argument("--nhe", action="store_true")
    a = p.parse_args(argv)
    try:
        os.nice(5)
    except (AttributeError, OSError):
        pass
    try:
        if a.viec == "install":
            cai(a.goc, a.nhe)
        elif a.viec == "do":
            noi(ok=True, **do(a.goc, a.luong, a.nhe))
        else:
            phuc_vu(a.goc, a.luong, a.nhe)
        return 0
    except Exception as e:      # noqa: BLE001 - máy chủ đọc dòng JSON, không đọc vết lỗi
        import traceback
        traceback.print_exc()
        if a.viec != "serve":
            noi(ok=False, error=f"{type(e).__name__}: {e}"[:300])
        return 1


if __name__ == "__main__":
    sys.exit(main())
