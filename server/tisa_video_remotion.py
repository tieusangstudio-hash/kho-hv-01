# -*- coding: utf-8 -*-
"""Dựng kiểu Studio (V4.15): đóng gói quy trình Remotion của cộng sự dựng video thành nút bấm.

Một video người nói -> nghe lời từng từ (sherpa tiếng Việt, offline) -> AI "đạo diễn" chia đoạn, viết lại phụ đề có *từ khoá*,
chọn bố cục mặt (toàn khung / khung bên / vòng tròn) và đặt graphic Remotion theo từng câu (bộ S5 ngang, S4 dọc: tím lavender
nhấn cam) -> cắt khoảng lặng (cuts.py/prep.py của skill) -> Remotion dựng từng đoạn -> ảnh bìa giấy nghiêng ở khung đầu
-> trộn giọng + SFX + nhạc nền nén theo giọng, nhỏ dần 2 giây cuối, loudnorm -14 -> master .mp4 + .srt + bia.png.

Dùng skill `tisa-edit-video-studio` có sẵn trong bộ não (remotion/, pipeline/, assets/sfx). Phần nặng chạy bằng Python
của skill (tisa_video_remotion_dung.py), server chỉ xếp hàng, gọi AI và theo dõi.

AI trong chat của TISA Agent gọi được qua công cụ hub `tisa_video_dung_studio` / `tisa_video_xem_studio` (chỉ chủ),
nên không cần phiên đăng nhập trình duyệt như trang Trình dựng.
"""
from __future__ import annotations

import asyncio
import glob
import json
import os
import re
import secrets
import shutil
import subprocess
import sys
import threading
import time
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional

from fastapi import Request

import tisa_video as tv

ID_RE = re.compile(r"^r[0-9a-f]{8}$")
TEP_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]{0,120}$")
MODEL = "sherpa-onnx-zipformer-vi-int8-2025-04-20"
DUOI_VIDEO = (".mp4", ".mov", ".m4v", ".mkv", ".webm")
# V4.20: không ghép ra một tệp mp4 in cứng nữa; dựng nền + từng graphic thành lớp riêng rồi đưa vào dự án Trình dựng video
BUOC = ["Chuẩn bị", "Nghe lời", "AI lên kịch bản dựng", "Cắt khoảng lặng", "Đặt graphic & phụ đề", "Remotion dựng nền người nói",
        "Remotion dựng từng graphic", "Ảnh bìa", "Đóng gói lớp"]
_VONG: Dict[str, Any] = {"ask": None, "vong": None}
_khoa = threading.Lock()
_hang: List[str] = []
_dang: Dict[str, Any] = {"id": "", "proc": None}
_cv = threading.Condition()


# ---------------------------------------------------------------- tìm bộ dựng trên máy
def _skill() -> Optional[Path]:
    if os.getenv("TISA_REMOTION_SKILL"):
        p = Path(os.environ["TISA_REMOTION_SKILL"])
        return p if (p / "remotion" / "render.mjs").is_file() else None
    goc = Path(__file__).resolve().parent.parent
    for g in [goc, Path.home() / "TISABot"]:
        for p in sorted(glob.glob(str(g / "brains" / "*" / "skills" / "tisa-edit-video-studio"))):
            if (Path(p) / "remotion" / "render.mjs").is_file() and (Path(p) / "pipeline" / "build_lib.py").is_file():
                return Path(p)
    return None


_py_cache: Dict[str, str] = {}


def _python(sk: Path) -> str:
    if "p" in _py_cache:
        return _py_cache["p"]
    ung = [os.getenv("TISA_REMOTION_PY") or "", str(sk / ".venv" / "bin" / "python"), str(Path.home() / "tisa_work" / "ffvenv" / "bin" / "python")]
    tim = ""
    for p in ung:
        if p and os.path.isfile(p):
            try:
                r = subprocess.run([p, "-c", "import sherpa_onnx, numpy, soundfile, scipy, PIL"], capture_output=True, timeout=60)
            except Exception:  # noqa: BLE001
                continue
            if r.returncode == 0:
                tim = p
                break
    _py_cache["p"] = tim
    return tim


def _model(sk: Path) -> str:
    for p in [os.getenv("TISA_ASR_MODEL") or "", str(sk / ".runtime" / "models" / MODEL), str(Path.home() / "tisa_work" / "models" / MODEL)]:
        if p and os.path.isfile(os.path.join(p, "encoder-epoch-12-avg-8.int8.onnx")):
            return p.rstrip("/") + "/"
    return ""


def _node() -> str:
    for p in [shutil.which("node") or "", str(Path.home() / ".local" / "bin" / "node"), "/opt/homebrew/bin/node", "/usr/local/bin/node"]:
        if p and os.path.isfile(p):
            return p
    return ""


def _bin_ff(ff: str) -> str:
    """Script của skill gọi đúng tên `ffmpeg`: tạo thư mục có lối tắt ffmpeg -> bản TISA Agent tìm được."""
    if os.path.basename(ff) == "ffmpeg":
        return os.path.dirname(ff)
    d = goc() / "_bin"
    d.mkdir(parents=True, exist_ok=True)
    l = d / "ffmpeg"
    try:
        if os.path.realpath(l) != os.path.realpath(ff):
            l.unlink(missing_ok=True)
            os.symlink(ff, l)
    except OSError:
        shutil.copy2(ff, l)
    return str(d)


def kiem_tra() -> dict:
    sk = _skill()
    thieu = []
    if not sk:
        thieu.append("bộ dựng Studio Remotion (kỹ năng tisa-edit-video-studio). Anh/chị chọn một trong 14 bộ graphic khác là dựng được ngay")
    else:
        if not (sk / "remotion" / "node_modules" / "remotion").is_dir():
            thieu.append("thư viện Remotion của bộ dựng (nhờ TISA Agent chạy npm install trong thư mục remotion của kỹ năng tisa-edit-video-studio)")
        if not _python(sk):
            thieu.append("Python có sherpa-onnx, numpy, soundfile, scipy, Pillow")
        if not _model(sk):
            thieu.append("Mô hình nghe tiếng Việt " + MODEL)
    if not _node():
        thieu.append("Node.js")
    if not tv.tim_ffmpeg():
        thieu.append("ffmpeg")
    return {"ok": not thieu, "thieu": thieu}


# ---------------------------------------------------------------- lưu việc
def goc() -> Path:
    p = tv.goc() / "_studio_remotion"
    p.mkdir(parents=True, exist_ok=True)
    return p


def thu(jid: str) -> Path:
    if not ID_RE.match(jid or ""):
        raise ValueError("Mã việc không hợp lệ.")
    return goc() / jid


def doc(jid: str) -> dict:
    p = thu(jid) / "viec.json"
    if not p.is_file():
        raise FileNotFoundError("Không thấy việc dựng này.")
    return json.loads(p.read_text("utf-8"))


def ghi(d: dict) -> None:
    p = thu(d["id"]) / "viec.json"
    tmp = p.with_suffix(".tmp")
    tmp.write_text(json.dumps(d, ensure_ascii=False, indent=1), "utf-8")
    os.replace(tmp, p)


def sua(jid: str, **kw) -> dict:
    with _khoa:
        d = doc(jid)
        d.update(kw)
        d["sua_luc"] = time.strftime("%Y-%m-%dT%H:%M:%S")
        ghi(d)
        return d


def liet_ke() -> List[dict]:
    ds = []
    for p in goc().glob("r*/viec.json"):
        try:
            ds.append(json.loads(p.read_text("utf-8")))
        except Exception:  # noqa: BLE001
            pass
    ds.sort(key=lambda d: d.get("tao_luc") or "", reverse=True)
    return ds


def _ten_tep(s: str) -> str:
    import unicodedata
    s = unicodedata.normalize("NFD", s or "").replace("đ", "d").replace("Đ", "D")
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    s = re.sub(r"[^A-Za-z0-9]+", "_", s).strip("_")
    return (s[:60] or "video").upper() if s else "VIDEO"


def ds_nhac() -> List[dict]:
    k = tv.goc() / "_kho" / "nhac"
    ds = []
    if k.is_dir():
        mo = {}
        try:
            j = json.loads((k / "ds.json").read_text("utf-8"))
            for x in (j if isinstance(j, list) else j.get("ds") or []):
                if isinstance(x, dict) and (x.get("tep") or x.get("file")):
                    mo[x.get("tep") or x.get("file")] = x
        except Exception:  # noqa: BLE001
            pass
        for p in sorted(k.glob("*.mp3")):
            x = mo.get(p.name) or {}
            dai = x.get("dai") or 0
            ds.append({"tep": p.name, "ten": x.get("ten") or p.stem.replace("-", " "),
                       "nhom": ("%d:%02d" % (dai // 60, dai % 60)) if dai else ""})
    return ds


def tao(nguon: Path, *, ten: str = "", khung: str = "tu-dong", yeu_cau: str = "", nhac: str = "knowledge-flow.mp3",
        nhan_bia: str = "", nguoi_tao: str = "", tao_du_an: bool = False) -> dict:
    nguon = Path(nguon).expanduser().resolve()
    if not nguon.is_file():
        raise FileNotFoundError("Không thấy tệp video: %s" % nguon)
    if nguon.suffix.lower() not in DUOI_VIDEO:
        raise ValueError("Cần tệp video mp4/mov/m4v/mkv/webm.")
    jid = "r" + secrets.token_hex(4)
    t = thu(jid)
    (t / "ra").mkdir(parents=True, exist_ok=True)
    nhac_tep = ""
    if nhac and nhac != "khong" and TEP_RE.match(nhac):
        p = tv.goc() / "_kho" / "nhac" / nhac
        if not p.is_file():      # Trình dựng lưu nhạc theo mã kho (id), đổi ra tên tệp
            try:
                for x in json.loads((tv.goc() / "_kho" / "nhac" / "ds.json").read_text("utf-8")):
                    if isinstance(x, dict) and x.get("id") == nhac and x.get("tep"):
                        p = tv.goc() / "_kho" / "nhac" / x["tep"]
                        nhac = x["tep"]
                        break
            except Exception:  # noqa: BLE001
                pass
        nhac_tep = str(p) if p.is_file() else ""
    d = {"id": jid, "ten": (ten or nguon.stem)[:120], "nguon": str(nguon), "khung": khung if khung in ("tu-dong", "ngang", "doc") else "tu-dong",
         "yeu_cau": (yeu_cau or "")[:2000], "nhac": nhac if nhac_tep else "", "nhac_tep": nhac_tep, "nhan_bia": (nhan_bia or "")[:34],
         "trang_thai": "cho", "buoc": 0, "buoc_ten": "Đang xếp hàng", "phan_tram": 0, "loi": "", "nhat_ky": [],
         "tao_luc": time.strftime("%Y-%m-%dT%H:%M:%S"), "nguoi_tao": nguoi_tao[:60], "ten_tep": _ten_tep(ten or nguon.stem),
         "tao_du_an": bool(tao_du_an)}
    ghi(d)
    xep_hang(jid)
    return d


# ---------------------------------------------------------------- hàng đợi
def xep_hang(jid: str) -> None:
    with _cv:
        if jid not in _hang:
            _hang.append(jid)
        _cv.notify()
    _dam_bao_tho()


_tho: Dict[str, Any] = {}


def _dam_bao_tho() -> None:
    t = _tho.get("t")
    if t and t.is_alive():
        return
    t = threading.Thread(target=_vong_tho, daemon=True, name="tisa-video-remotion")
    _tho["t"] = t
    t.start()


def _vong_tho() -> None:
    while True:
        with _cv:
            while not _hang:
                _cv.wait(timeout=60)
            jid = _hang.pop(0)
        try:
            chay(jid)
        except Exception as e:  # noqa: BLE001
            try:
                sua(jid, trang_thai="loi", loi=str(e)[:600])
            except Exception:  # noqa: BLE001
                pass


class Huy(Exception):
    pass


def _ghi_nk(jid: str, dong: str) -> None:
    with _khoa:
        d = doc(jid)
        nk = d.get("nhat_ky") or []
        nk.append(dong[:300])
        d["nhat_ky"] = nk[-40:]
        ghi(d)


def _chay_lenh(jid: str, args: List[str], *, cwd: Optional[str] = None, env: Optional[dict] = None, theo: Optional[Callable[[str], None]] = None,
               cho_toi_da: int = 3600) -> str:
    if doc(jid).get("huy"):
        raise Huy()
    import tisa_do_nghe
    if tisa_do_nghe.may_yeu():          # (V6.34) VPS nhỏ: dựng từng lớp một, khỏi hết bộ nhớ giữa chừng
        env = dict(env or os.environ, PAR_LOP="1", TISA_LOP_CUNG_LUC="1")
    p = subprocess.Popen(tisa_do_nghe.nhe() + list(args), cwd=cwd, env=env, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8", errors="replace", bufsize=1)
    _dang.update(id=jid, proc=p)
    ra: List[str] = []
    bd = time.time()
    try:
        for dong in p.stdout:  # type: ignore[union-attr]
            dong = dong.rstrip()
            ra.append(dong)
            if theo:
                theo(dong)
            if time.time() - bd > cho_toi_da:
                p.kill()
                raise RuntimeError("Quá lâu (%d phút), đã dừng." % (cho_toi_da // 60))
        p.wait()
    finally:
        _dang.update(id="", proc=None)
    if doc(jid).get("huy"):
        raise Huy()
    if p.returncode != 0:
        duoi = "\n".join(x for x in ra[-12:] if x.strip())
        raise RuntimeError("Lệnh %s lỗi: %s" % (os.path.basename(args[1] if len(args) > 1 else args[0]), duoi[-700:]))
    return "\n".join(ra)


def huy(jid: str) -> dict:
    d = sua(jid, huy=True)
    with _cv:
        if jid in _hang:
            _hang.remove(jid)
            d = sua(jid, trang_thai="huy", buoc_ten="Đã huỷ")
    p = _dang.get("proc")
    if _dang.get("id") == jid and p is not None:
        try:
            p.kill()
        except Exception:  # noqa: BLE001
            pass
    return d


# ---------------------------------------------------------------- AI đạo diễn
CATALOG = {
    "S5": """Khung NGANG 1920x1080. Bố cục mặt (bo_cuc): "full" (mặt toàn khung), "right" (mặt thành khung bo tròn bên PHẢI, nửa trái trống cho graphic),
"left" (mặt khung bên TRÁI, nửa phải cho graphic), "pipL"/"pipR" (mặt thu thành vòng tròn nhỏ góc dưới trái/phải), "hide" (ẩn mặt).
Phụ đề karaoke tự nằm dưới y≈1008: graphic KHÔNG đặt y>880. Khi "full": chỉ đặt graphic nhỏ ở mép trên (y≤120) hoặc một bên không che mặt (mặt ở giữa x 700-1250, y 150-800).
Khi "right": graphic nằm trong x 60-960. Khi "left": graphic trong x 960-1880.
Các loại graphic (x,y,w là toạ độ góc trên trái theo pixel):
- pill: nhãn nhỏ đầu khung {"type":"pill","w0":10,"w1":19,"y":44,"text":"1 CÂU LỆNH = 1 NHÂN SỰ SỐ","size":34}
- badge: băng chữ lớn {"type":"badge","w0":46,"x":0,"w":1920,"y":850,"text":"XEM TOÀN BỘ QUY TRÌNH","size":42,"icon":"video","color":"violet"} (color bỏ trống = cam)
- title: tiêu đề to 1-2 dòng {"type":"title","w0":60,"w1":79,"x":60,"w":900,"y":270,"kicker":"ĐÂY LÀ","lines":["TISABOT","AI AGENT"],"size":120,"fx":"flipX"}
- chips: danh sách hiện dần {"type":"chips","w0":19,"w1":41,"x":1360,"w":520,"y":200,"h":84,"fs":30,"title":"","items":[{"w0":19,"text":"Mở Facebook","icon":"web"},{"w0":21,"text":"Đăng hàng chục nhóm","icon":"post"}]}
- flow: các bước nối nhau {"type":"flow","w0":79,"w1":99,"x":60,"w":860,"y":190,"nw":250,"per":2,"fs":28,"title":"NHƯ MỘT NHÂN SỰ THẬT","nodes":[{"w0":80,"text":"Cầm chuột","icon":"hand"},{"w0":84,"text":"Gõ phím","icon":"pen"}]}
- tag: thẻ nhỏ {"type":"tag","w0":138,"w1":160,"x":1280,"y":130,"text":"Tự tìm hội nhóm","icon":"target","c":"o"} (c: "o" cam, "v" tím)
- stamp: con dấu nghiêng nhấn mạnh {"type":"stamp","w0":41,"w1":44,"x":430,"y":640,"text":"CÓ TIN KHÔNG?","rot":-8,"size":62} (thêm "color":"v" cho tím)
- cta: kêu gọi cuối {"type":"cta","w0":300,"y":760,"bw":900,"l1":"BẤM LINK BÊN DƯỚI","l2":"TÌM HIỂU HỆ THỐNG TISABOT"}
- logo: logo thương hiệu {"type":"logo","w0":290,"y":80,"h":300,"cx":960}""",
    "S4": """Khung DỌC 1080x1920. Vùng an toàn chữ: x 80-1000, y 220-1500. Bố cục mặt (bo_cuc): "full" (mặt toàn khung, mặt quanh y 600-1100),
"low" (mặt hạ thấp, nửa trên trống cho graphic y 220-700), "split" (mặt ở nửa dưới y>880, nửa trên cho graphic y 220-800), "pip" (mặt vòng tròn nhỏ góc dưới trái), "hide" (ẩn mặt).
Phụ đề karaoke tự đặt quanh y 1440 (khi split: y 860), graphic tránh vùng đó.
Khi "full": graphic chỉ ở trên đầu (y 220-420) và nhỏ, không che mặt.
Các loại graphic:
- pill {"type":"pill","w0":0,"w1":52,"y":260,"text":"HÃY MANG THEO","size":40,"dark":true}
- badge {"type":"badge","w0":80,"w1":108,"y":260,"text":"DỰNG VIDEO","size":56} (thêm "color":"violet")
- title {"type":"title","w0":2,"w1":90,"y":260,"lines":["BẮT ĐẦU TỪ","MỘT VIỆC NHỎ"],"size":100}
- chips {"type":"chips","w0":110,"w1":194,"y":300,"cols":2,"items":[{"w0":122,"text":"Cắt khoảng lặng","h":96},{"w0":144,"text":"Thêm phụ đề","h":96}]}
- flow {"type":"flow","w0":0,"w1":64,"y":260,"title":"BẠN LÀ NGƯỜI KIỂM SOÁT","big":true,"nodes":[{"w0":9,"text":"Giao việc"},{"w0":25,"text":"Kiểm tra"},{"w0":47,"text":"Duyệt"}]}
- tag {"type":"tag","w0":54,"w1":122,"x":80,"y":300,"text":"Sản phẩm","icon":"cart","c":"v"}
- stamp {"type":"stamp","w0":92,"w1":108,"y":470,"text":"LỊCH ĐÃ KÍN","icon":"cal","size":70}
- cta {"type":"cta","w0":14,"y":300,"l1":"BẤM LINK BÊN DƯỚI","l2":"ĐĂNG KÝ HỌC THỬ","nourl":true}
- logo {"type":"logo","w0":0,"w1":90,"y":260,"h":300}""",
}
ICON = "img video post chat ads bot user clock cal web bolt heart data flow tool steps check target money q brand pen idea plan folder cart card chart link zalo laptop hand"

HE_DUNG = """Bạn là đạo diễn dựng video ngắn của Học Viện TISA, dựng theo bộ Studio Remotion (tím lavender, nhấn cam) giống video mẫu đã dựng mà chủ rất ưng.
Bạn nhận lời nói của video (danh sách từ có CHỈ SỐ) và trả về KẾ HOẠCH DỰNG dạng JSON. Máy sẽ tự cắt khoảng lặng, dựng Remotion, phụ đề karaoke, trộn nhạc.

Nguyên tắc dựng (bắt buộc):
1. Chia video thành 4-9 ĐOẠN theo ý (đoạn đầu id "hook" là câu móc 5-15 giây đầu; đoạn cuối id "cta" nếu có lời kêu gọi). Các đoạn LIỀN NHAU, phủ hết từ 0 tới từ cuối, theo đúng thứ tự (không đảo).
   Mỗi đoạn có i0, i1 (chỉ số từ đầu/cuối, tính cả hai đầu). Đoạn nói vấp, nói lại, câu thừa: ghi vào "bo" các khoảng [i0,i1] cần bỏ (chỉ bỏ khi chắc chắn là lặp/vấp).
2. "loi": viết lại lời của đoạn thành phụ đề ĐÚNG chính tả tiếng Việt, đúng tên riêng/thương hiệu (máy nghe hay sai: TISA, TISABOT, AI Agent, Zoom, Facebook...), giữ nguyên ý và số từ gần như lời gốc (không tóm tắt, không thêm câu).
   Đánh dấu 1-3 cụm từ khoá mỗi câu bằng *dấu sao* (vd: "chỉ cần *một câu lệnh* là có *một nhân sự số*"). Từ khoá được tô màu và máy tự zoom nhẹ vào mặt ở đó.
3. "bo_cuc": đổi bố cục mặt THEO Ý: hook và kết thường "full"; thân bài xen kẽ khung bên + graphic, vòng tròn nhỏ khi graphic lớn cần chỗ. Không giữ một bố cục suốt video, không đổi quá dày (mỗi bố cục ≥3 giây).
   Mỗi phần tử [chỉ_số_từ_bắt_đầu, "tên"]; phần tử đầu tiên bắt đầu ở i0 của đoạn.
   QUAN TRỌNG: đã cho mặt sang một bên/thu nhỏ thì nửa trống PHẢI có graphic LỚN (title, flow, chips) gần như suốt thời gian đó (pill/tag nhỏ không đủ lấp).
   Không có gì đáng lấp thì để "full". Máy sẽ tự trả về "full" ở chỗ bố cục bên mà thiếu graphic lớn.
4. "graphic": mỗi đoạn 1-4 graphic, xuất hiện ĐÚNG lúc từ tương ứng được nói (w0 = chỉ số từ bắt đầu hiện, w1 = chỉ số từ cuối còn hiện; bỏ w1 = tới hết đoạn).
   Chữ trên graphic ngắn (2-6 từ), VIẾT HOA cho title/badge/stamp/pill, nói đúng ý câu đang nói. Nhịp đổi hình/chữ khoảng 3 giây. Tối đa 2 graphic cùng lúc. Không che mặt.
   Không ghi giá tiền/học phí. Icon chỉ dùng trong: %s.
5. "sfx": tiếng kèm hình [chỉ_số_từ, "whoosh|pop|impact|ding|riser", âm_lượng 0.3-0.6]: pop khi thẻ/chip hiện, impact khi con dấu, whoosh khi đổi bố cục/tiêu đề lớn, ding khi chốt ý, riser trước cao trào. Không dày đặc.
6. "bia": ảnh bìa ở khung đầu (tờ giấy nghiêng trên ảnh mặt): "nhan" nhãn đỏ nhỏ (tên thương hiệu/chủ đề, ≤24 ký tự), "dong" 2-3 dòng tiêu đề VIẾT HOA thật hay, mỗi dòng ≤14 ký tự, đúng nội dung; "y_chinh" một dòng ý chính ngắn (≤40 ký tự) hoặc "".
7. "ten": tên ngắn cho tệp video (không dấu cũng được).

%s

Chỉ trả JSON, không giải thích, theo mẫu:
{"ten":"...","bia":{"nhan":"...","dong":["...","..."],"y_chinh":"..."},
 "doan":[{"id":"hook","i0":0,"i1":45,"bo":[],"loi":"...","bo_cuc":[[0,"full"]],"graphic":[{...}],"sfx":[[10,"pop",0.4]]}, ...]}"""


def cau_hoi(d: dict, words: list, dai: float) -> str:
    dong = []
    cum = []
    for i, w in enumerate(words):
        cum.append("%d:%s" % (i, w[0]))
        if len(cum) == 20:
            dong.append("[%.1fs] " % words[i - 19][1] + " ".join(cum))
            cum = []
    if cum:
        dong.append("[%.1fs] " % words[len(words) - len(cum)][1] + " ".join(cum))
    them = []
    if d.get("yeu_cau"):
        them.append("Yêu cầu riêng của chủ cho video này: " + d["yeu_cau"])
    if d.get("nhan_bia"):
        them.append("Nhãn đỏ trên bìa dùng đúng chữ: " + d["nhan_bia"])
    return ("Video dài %.1f giây, %d từ (chỉ số 0..%d). Lời nói máy nghe được (có thể sai chính tả, hãy sửa trong \"loi\"):\n%s\n\n%s"
            % (dai, len(words), len(words) - 1, "\n".join(dong), "\n".join(them))).strip()


def _lay_json(text: str) -> dict:
    s = (text or "").strip()
    s = re.sub(r"^```(?:json)?\s*|\s*```$", "", s)
    a, b = s.find("{"), s.rfind("}")
    if a < 0 or b <= a:
        raise ValueError("AI không trả kế hoạch JSON.")
    return json.loads(s[a:b + 1])


def chuan_ke_hoach(j: dict, n: int) -> dict:
    """Sửa kế hoạch cho chắc chạy: đoạn liền nhau phủ đủ 0..n-1, id an toàn, khoảng bỏ nằm trong đoạn."""
    ds = [x for x in (j.get("doan") or []) if isinstance(x, dict)]
    ra = []
    dung = set()
    for x in ds:
        try:
            i0, i1 = int(x.get("i0")), int(x.get("i1"))
        except Exception:  # noqa: BLE001
            continue
        if i1 < i0:
            continue
        sid = re.sub(r"[^a-z0-9]", "", str(x.get("id") or "").lower())[:12] or "d"
        if sid in dung or not sid[0].isalpha():
            sid = "d%d" % (len(ra) + 1)
        dung.add(sid)
        x.update(id=sid, i0=i0, i1=i1)
        ra.append(x)
    ra.sort(key=lambda x: x["i0"])
    if not ra:
        raise ValueError("Kế hoạch không có đoạn nào.")
    ra[0]["i0"] = 0
    for a, b in zip(ra, ra[1:]):
        b["i0"] = a["i1"] + 1
    ra[-1]["i1"] = n - 1
    ra = [x for x in ra if x["i1"] >= x["i0"]]
    for x in ra:
        bo = []
        for k in x.get("bo") or []:
            try:
                a, b = int(k[0]), int(k[1])
            except Exception:  # noqa: BLE001
                continue
            a, b = max(a, x["i0"]), min(b, x["i1"])
            if a <= b and not (a == x["i0"] and b == x["i1"]):
                bo.append([a, b])
        x["bo"] = sorted(bo)
    j["doan"] = ra
    return j


def _manh(x: dict) -> List[list]:
    """Đoạn -> các mảnh ["t","A",i0,i1] sau khi bỏ khoảng vấp/lặp."""
    out = []
    cur = x["i0"]
    for a, b in x.get("bo") or []:
        if a > cur:
            out.append(["t", "A", cur, a - 1])
        cur = max(cur, b + 1)
    if cur <= x["i1"]:
        out.append(["t", "A", cur, x["i1"]])
    return out or [["t", "A", x["i0"], x["i1"]]]


def _hoi_ai(jid: str, he: str, hoi: str) -> str:
    ask, vong = _VONG.get("ask"), _VONG.get("vong")
    if ask is None or vong is None:
        raise RuntimeError("Chưa có bộ não AI cho TISA Agent (cần kết nối Claude hoặc bộ não khác).")
    fut = asyncio.run_coroutine_threadsafe(asyncio.wait_for(ask(he, hoi), timeout=420), vong)
    while not fut.done():
        if doc(jid).get("huy"):
            fut.cancel()
            raise Huy()
        time.sleep(1)
    return fut.result()


# ---------------------------------------------------------------- chạy một việc
def chay(jid: str) -> None:
    d = doc(jid)
    if d.get("huy"):
        sua(jid, trang_thai="huy", buoc_ten="Đã huỷ")
        return
    t = thu(jid)
    kt = kiem_tra()
    if not kt["ok"]:
        sua(jid, trang_thai="loi", loi="Máy còn thiếu: " + "; ".join(kt["thieu"]))
        return
    sk = _skill()
    py = _python(sk)
    ff = tv.tim_ffmpeg()
    env = dict(os.environ, TISA_SKILL=str(sk), TISA_WORK=str(t), TISA_ASR_MODEL=_model(sk), TISA_FF=ff,
               TISA_FONTS=str(Path(__file__).resolve().parent.parent / "dashboard" / "fonts"),
               PATH=os.pathsep.join([_bin_ff(ff), os.path.dirname(_node()), os.environ.get("PATH", "")]), PYTHONIOENCODING="utf-8")
    bd = time.time()

    def buoc(k: int, pt: int = 0, them: str = ""):
        sua(jid, trang_thai="dang", buoc=k + 1, buoc_ten=BUOC[k] + (" · " + them if them else ""), phan_tram=pt)

    try:
        # 1. chuẩn bị
        buoc(0, 2)
        td = tv.tham_do(Path(d["nguon"]))
        w, h, dai = int(td.get("w") or 0), int(td.get("h") or 0), float(td.get("dai") or 0)
        if not dai or not td.get("co_am", True):
            raise RuntimeError("Video không đọc được hoặc không có tiếng nói.")
        if dai > 20 * 60:
            raise RuntimeError("Video dài quá 20 phút, hãy cắt nhỏ trước khi dựng kiểu Studio.")
        doc_khung = h > w
        comp = "S4" if (d["khung"] == "doc" or (d["khung"] == "tu-dong" and doc_khung)) else "S5"
        sua(jid, comp=comp, dai_nguon=round(dai, 2), w=w, h=h)
        _chay_lenh(jid, [ff, "-v", "error", "-y", "-i", d["nguon"], "-vn", "-ac", "1", "-ar", "16000", str(t / "a16.wav")], env=env)
        # 2. nghe lời
        buoc(1, 8)
        _chay_lenh(jid, [py, str(sk / "pipeline" / "tr.py"), str(t / "a16.wav"), str(t / "words.json")], cwd=str(sk / "pipeline"), env=env,
                   theo=lambda s: None)
        words = json.loads((t / "words.json").read_text("utf-8"))
        if len(words) < 8:
            raise RuntimeError("Máy nghe được quá ít lời (%d từ). Kiểu Studio dành cho video người nói." % len(words))
        # 3. AI lên kịch bản
        buoc(2, 15)
        he = HE_DUNG % (ICON, CATALOG[comp])
        hoi = cau_hoi(d, words, dai)
        loi_cu = ""
        for lan in range(2):
            text = _hoi_ai(jid, he, hoi + (("\n\nLần trước trả sai: %s. Trả lại JSON đúng mẫu." % loi_cu) if loi_cu else ""))
            try:
                plan = chuan_ke_hoach(_lay_json(text), len(words))
                break
            except Exception as e:  # noqa: BLE001
                loi_cu = str(e)[:200]
                if lan:
                    raise RuntimeError("AI chưa lên được kế hoạch dựng: " + loi_cu)
        (t / "plan.json").write_text(json.dumps(plan, ensure_ascii=False, indent=1), "utf-8")
        if plan.get("ten") and not d.get("ten_dat"):
            sua(jid, ten_tep=_ten_tep(str(plan["ten"])))
        _ghi_nk(jid, "AI chia %d đoạn: %s" % (len(plan["doan"]), ", ".join("%s (%d graphic)" % (x["id"], len(x.get("graphic") or [])) for x in plan["doan"])))
        # 4. cắt khoảng lặng
        buoc(3, 25)
        pj = {"aspect": "9:16" if comp == "S4" else "16:9",
              "sources": {"A": {"video": d["nguon"], "wav16": str(t / "a16.wav"), "words": str(t / "words.json"), "gain_db": 0, "denoise": True,
                                "maxgap": 0.3}},
              "sections": {x["id"]: _manh(x) for x in plan["doan"]}}
        (t / "project.json").write_text(json.dumps(pj, ensure_ascii=False, indent=1), "utf-8")
        _chay_lenh(jid, [py, str(sk / "pipeline" / "cuts.py"), str(t / "project.json")], cwd=str(sk / "pipeline"), env=env)
        _chay_lenh(jid, [py, str(sk / "pipeline" / "prep.py"), str(t / "project.json")], cwd=str(sk / "pipeline"), env=env)
        # 5. props
        buoc(4, 35)
        (t / "props").mkdir(exist_ok=True)
        (t / "rend").mkdir(exist_ok=True)
        _chay_lenh(jid, [py, str(Path(__file__).resolve().parent / "tisa_video_remotion_dung.py"), "props", str(t)], cwd=str(sk / "pipeline"), env=env,
                   theo=lambda s: s.startswith("PROPS") and _ghi_nk(jid, s[6:]))
        order = json.loads((t / "order.json").read_text("utf-8"))
        # 6. Remotion dựng NỀN: người nói đổi bố cục + nền tím, KHÔNG graphic, KHÔNG phụ đề (phụ đề thành khối chữ sửa được)
        buoc(5, 40, "0/%d đoạn" % len(order))
        (t / "props_nen").mkdir(exist_ok=True)
        lop_jobs = []
        (t / "lop").mkdir(exist_ok=True)
        for sid in order:
            pr = json.loads((t / "props" / (sid + ".json")).read_text("utf-8"))
            (t / "props_nen" / (sid + ".json")).write_text(json.dumps(dict(pr, els=[], subs=None), ensure_ascii=False), "utf-8")
            for i, e in enumerate(pr.get("els") or []):
                f0, f1 = int(e.get("f0") or 0), int(e.get("f1") or pr["frames"])
                if f1 - f0 < 2:
                    continue
                nhan = e.get("title") or e.get("text") or e.get("label") or e.get("type")
                lop_jobs.append({"id": "%s_%d" % (sid, i), "sid": sid, "type": e.get("type") or "", "ten": str(nhan or "")[:40],
                                 "props": dict(pr, alpha=True, head=None, subs=None, els=[e]), "f0": f0, "f1": min(f1, pr["frames"]),
                                 "out": str(t / "lop" / ("%s_%d.mov" % (sid, i)))})
        (t / "lop_jobs.json").write_text(json.dumps(lop_jobs, ensure_ascii=False), "utf-8")
        tien: Dict[str, int] = {}

        def theo_render(s: str):
            m = re.match(r"^(\S+) (\d+)%$", s)
            m2 = re.match(r"^(\S+) done ", s)
            if m and m.group(1) in order:
                tien[m.group(1)] = int(m.group(2))
            elif m2 and m2.group(1) in order:
                tien[m2.group(1)] = 100
            else:
                return
            xong = sum(1 for v in tien.values() if v >= 100)
            pt = 40 + int(25 * sum(tien.values()) / (100 * len(order)))
            sua(jid, phan_tram=pt, buoc_ten="%s · %d/%d đoạn" % (BUOC[5], xong, len(order)))
        _chay_lenh(jid, [_node(), "render.mjs", comp, str(t / "props_nen"), str(t / "rend_nen"), *order], cwd=str(sk / "remotion"),
                   env=dict(env, STALL="180"), theo=theo_render, cho_toi_da=3 * 3600)
        thieu = [s for s in order if not (t / "rend_nen" / (s + ".mp4")).is_file()]
        if thieu:
            raise RuntimeError("Remotion chưa dựng xong đoạn: " + ", ".join(thieu))
        shutil.rmtree(sk / "remotion" / "public" / ("tv_" + jid), ignore_errors=True)
        # 7. Remotion dựng TỪNG graphic thành lớp trong suốt (mỗi graphic một khối kéo/phóng to được trong Trình dựng)
        buoc(6, 66, "0/%d graphic" % len(lop_jobs))

        def theo_lop(s: str):
            m = re.match(r"^LOP (\d+)/(\d+)", s)
            if m and int(m.group(2)):
                sua(jid, phan_tram=66 + int(20 * int(m.group(1)) / int(m.group(2))), buoc_ten="%s · %s/%s graphic" % (BUOC[6], m.group(1), m.group(2)))
        if lop_jobs:
            _chay_lenh(jid, [_node(), str(Path(__file__).resolve().parent / "tisa_remotion_lop.mjs"), str(sk / "remotion"), comp, str(t / "lop_jobs.json")],
                       cwd=str(sk / "remotion"), env=env, theo=theo_lop, cho_toi_da=2 * 3600)
        # 8. bìa
        buoc(7, 87)
        _chay_lenh(jid, [py, str(Path(__file__).resolve().parent / "tisa_video_remotion_dung.py"), "bia", str(t)], cwd=str(sk / "pipeline"), env=env)
        # 9. đóng gói lớp: video nền kèm giọng, graphic cắt sát khung (webm có alpha), phụ đề, SFX, nhạc -> ra/lop.json
        buoc(8, 90)
        out = _chay_lenh(jid, [py, str(Path(__file__).resolve().parent / "tisa_video_remotion_dung.py"), "lop", str(t)], cwd=str(sk / "pipeline"), env=env)
        kq = json.loads((t / "ra" / "ket_qua.json").read_text("utf-8"))
        for dong in out.splitlines():
            if dong.startswith("LOP dong goi"):
                _ghi_nk(jid, dong[4:])
        if d.get("tao_du_an"):           # cộng sự / AI trong chat: luôn ra một dự án mới trong Trình dựng video để chủ mở ra kiểm và sửa
            dd = lap_du_an(jid, None, kq=kq)
            kq["da_id"] = dd["id"]
        sua(jid, trang_thai="xong", phan_tram=100, buoc_ten="Xong sau %d phút" % max(1, round((time.time() - bd) / 60)), ket_qua=kq, loi="")
        for p in ("a16.wav",):
            (t / p).unlink(missing_ok=True)
    except Huy:
        sua(jid, trang_thai="huy", buoc_ten="Đã huỷ")
        shutil.rmtree(sk / "remotion" / "public" / ("tv_" + jid), ignore_errors=True)
    except Exception as e:  # noqa: BLE001
        sua(jid, trang_thai="loi", loi=str(e)[:900])


def lam_lai_bia(jid: str, bia: dict) -> None:
    """Sửa chữ/vị trí bìa rồi ghép lại (không dựng Remotion lại)."""
    d = doc(jid)
    if d.get("trang_thai") != "xong":
        raise ValueError("Video chưa dựng xong.")
    sach = {}
    if "dong" in bia:
        sach["dong"] = [str(x)[:22] for x in (bia.get("dong") or []) if str(x).strip()][:3]
    for k, n in (("nhan", 34), ("y_chinh", 48), ("vi_tri", 8)):
        if k in bia:
            sach[k] = str(bia.get(k) or "")[:n]
    sk = _skill()
    t = thu(jid)
    sua(jid, bia_sua=sach, trang_thai="dang", buoc=8, buoc_ten="Làm lại bìa", phan_tram=90)
    py = _python(sk)
    ff = tv.tim_ffmpeg()
    env = dict(os.environ, TISA_SKILL=str(sk), TISA_WORK=str(t), TISA_ASR_MODEL=_model(sk), TISA_FF=ff,
               TISA_FONTS=str(Path(__file__).resolve().parent.parent / "dashboard" / "fonts"), PYTHONIOENCODING="utf-8")
    try:
        for m in ("bia",):
            _chay_lenh(jid, [py, str(Path(__file__).resolve().parent / "tisa_video_remotion_dung.py"), m, str(t)], cwd=str(sk / "pipeline"), env=env)
        kq = json.loads((t / "ra" / "ket_qua.json").read_text("utf-8"))
        sua(jid, trang_thai="xong", phan_tram=100, buoc_ten="Đã làm lại bìa", ket_qua=kq, huy=False)
    except Exception as e:  # noqa: BLE001
        sua(jid, trang_thai="xong", buoc_ten="Làm lại bìa lỗi", loi=str(e)[:600], huy=False)


def lap_du_an(jid: str, da_id: Optional[str] = None, kq: Optional[dict] = None, ai: Optional[dict] = None) -> dict:
    """V4.20: đưa kết quả dựng kiểu Studio vào dự án Trình dựng video thành TỪNG LỚP sửa được:
    làn Video = người nói + nền (có giọng), làn Hình = mỗi graphic Remotion một khối trong suốt (kéo, phóng to, xoá) + ảnh bìa ở đầu,
    làn Chữ 3 = phụ đề karaoke (sửa chữ, đổi kiểu), làn Âm 1 = SFX, làn Âm 2 = nhạc nền (tự nhỏ dưới giọng).
    da_id rỗng: tạo dự án mới. Có da_id: thay timeline của dự án đó (trang dựng có Hoàn tác). Trả dự án đã lưu."""
    d = doc(jid)
    t = thu(jid)
    ra = t / "ra"
    lp = json.loads((ra / "lop.json").read_text("utf-8"))
    if da_id:
        da = tv.doc(da_id)
    else:
        da = tv.du_an_moi("🎞 " + (d.get("ten") or "Video kiểu Studio")[:110], "", ai or ({"id": "cong-su-ai", "ten": d.get("nguoi_tao") or "Cộng sự AI"}))
    mdir = tv.thu_muc(da["id"]) / "media"
    mdir.mkdir(parents=True, exist_ok=True)
    WW, HH = lp["khung"]
    tong = float(lp["dai"])
    media, khoi = list(da.get("media") or []), []

    def chep(src: Path, loai: str, ten: str, **them) -> dict:
        mid = secrets.token_hex(4)
        dich = mdir / ("%s%s" % (mid, src.suffix.lower()))
        try:
            os.link(src, dich)
        except OSError:
            shutil.copyfile(src, dich)
        m = {"id": mid, "ten": ten[:150], "file": dich.name, "loai": loai, "dai": 0, "w": 0, "h": 0, "co_am": loai != "anh"}
        m.update(them)
        media.append(m)
        return m

    def kid() -> str:
        return secrets.token_hex(4)
    nen = chep(ra / lp["nen"], "video", "🎞 Người nói + nền (%s)" % (d.get("ten") or "Studio")[:60], dai=tong, w=WW, h=HH, co_am=True)
    khoi.append({"id": kid(), "lan": "video", "bd": 0, "dai": round(tong, 3), "media": nen["id"], "cat": 0, "toc": 1, "am": 1, "khung": "day"})
    for x in lp.get("lop") or []:
        src = ra / x["tep"]
        if not src.is_file():
            continue
        m = chep(src, "video", "✨ Graphic %s%s" % (x.get("loai") or "", (" · " + x["ten"]) if x.get("ten") else ""), dai=x["dai"],
                 w=int(x.get("w") or round(x["rong"] * WW)), h=int(x.get("h") or 0), co_am=False)
        khoi.append({"id": kid(), "lan": "hinh", "bd": round(x["t"], 3), "dai": round(x["dai"], 3), "media": m["id"],
                     "x": x["x"], "y": x["y"], "rong": x["rong"], "xoay": 0, "hieu_ung": ""})
    if (ra / (lp.get("bia") or "bia.png")).is_file():
        mb = chep(ra / lp["bia"], "anh", "🖼 Ảnh bìa (khung đầu)", w=WW, h=HH, co_am=False)
        khoi.append({"id": kid(), "lan": "hinh", "bd": 0, "dai": 0.1, "media": mb["id"], "x": 0.5, "y": 0.5, "rong": 1, "xoay": 0, "hieu_ung": ""})
    co = 56 if WW > HH else 60
    for p in lp.get("phu_de") or []:
        khoi.append({"id": kid(), "lan": "chu3", "bd": p["bd"], "dai": max(0.2, p["dai"]), "chu": " ".join(w["w"] for w in p["tu"]), "kieu": "phu_de",
                     "font": "Be Vietnam Pro", "dam": 900, "co": co, "mau": "#ffffff", "nen": "", "vien": "#1E1452", "bong": True,
                     "x": 0.5, "y": p["y"], "can": "center", "hieu_ung": "", "pd": 1, "nhan": "nen_tu", "mau_nhan": "#6D3BFF", "rong": 0.84, "tu": p["tu"]})
    sk = _skill()
    sfx_m: Dict[str, dict] = {}
    for (at, ten, g) in lp.get("sfx") or []:
        src = (sk / "assets" / "sfx" / (ten + ".wav")) if sk else None
        if not src or not src.is_file():
            continue
        if ten not in sfx_m:
            td = tv.tham_do(src)
            sfx_m[ten] = chep(src, "am", "🔊 " + ten, dai=td.get("dai") or 1, sfx=True)
        m = sfx_m[ten]
        khoi.append({"id": kid(), "lan": "am1", "bd": round(max(0.0, at), 3), "dai": round(min(m["dai"] or 1, max(0.1, tong - at)), 3), "media": m["id"],
                     "cat": 0, "toc": 1, "am": round(min(1.0, float(g) * 1.4), 3)})
    nh = Path(lp.get("nhac") or "")
    if lp.get("nhac") and nh.is_file():
        td = tv.tham_do(nh)
        m = chep(nh, "am", "♪ " + nh.stem, dai=td.get("dai") or tong, nhac=True)
        khoi.append({"id": kid(), "lan": "am2", "bd": 0, "dai": round(tong, 3), "media": m["id"], "cat": 0, "toc": 1, "am": 0.22, "nhac": True, "mo_dan": 2})
    da2 = dict(da, media=media, khoi=khoi, ti_le="16:9" if WW > HH else "9:16", mat=None, ket=None, mau=None, dep=None)
    da2 = tv.chuan_du_an(da2, da)
    tv.ghi(da2)
    kq = kq if kq is not None else (d.get("ket_qua") or {})
    if not da_id:
        sua(jid, du_an=da2["id"])
    return da2


def _cong_khai(d: dict) -> dict:
    o = {k: d.get(k) for k in ("id", "ten", "khung", "comp", "yeu_cau", "nhac", "trang_thai", "buoc", "buoc_ten", "phan_tram", "loi", "nhat_ky",
                               "tao_luc", "sua_luc", "ket_qua", "dai_nguon", "ten_tep", "bia_sua", "du_an")}
    o["nguon_ten"] = os.path.basename(d.get("nguon") or "")
    o["tong_buoc"] = len(BUOC)
    try:
        o["bia"] = json.loads((thu(d["id"]) / "plan.json").read_text("utf-8")).get("bia") or {}
    except Exception:  # noqa: BLE001
        o["bia"] = {}
    o["bia"].update(d.get("bia_sua") or {})
    return o


def tom_tat(d: dict) -> str:
    """Báo cho AI trong chat."""
    s = "Việc %s (%s): %s" % (d["id"], d.get("ten"), {"cho": "đang xếp hàng", "dang": "đang dựng", "xong": "XONG", "loi": "LỖI", "huy": "đã huỷ"}.get(d.get("trang_thai"), d.get("trang_thai")))
    if d.get("trang_thai") == "dang":
        s += " · bước %s/%d %s · %s%%" % (d.get("buoc"), len(BUOC), d.get("buoc_ten"), d.get("phan_tram"))
    if d.get("loi"):
        s += " · " + d["loi"]
    kq = d.get("ket_qua") or {}
    if d.get("trang_thai") == "xong" and kq:
        r = thu(d["id"]) / "ra"
        da = kq.get("da_id") or d.get("du_an")
        if da:
            s += ("\nĐã tạo dự án Trình dựng video %s (mở: /tisa-video/#da=%s). Trong đó mỗi graphic là một lớp trên làn Hình (kéo, phóng to, xoá được), "
                  "phụ đề là khối chữ sửa được, nhạc và SFX ở làn âm thanh, ảnh bìa ở đầu. Dài %s giây. Chủ mở dự án để kiểm, sửa rồi bấm Xuất video."
                  % (da, da, kq.get("dai")))
        elif kq.get("lop"):
            s += "\nĐã dựng xong các lớp (%s graphic), chờ đưa vào dự án Trình dựng. Dài %s giây." % (kq.get("so_lop"), kq.get("dai"))
        else:
            s += ("\nVideo: %s\nẢnh bìa: %s\nPhụ đề: %s\nDài %s giây, %s LUFS."
                  % (r / kq["video"], r / kq["bia"], r / kq["srt"], kq.get("dai"), kq.get("lufs")))
    return s


# ---------------------------------------------------------------- công cụ cho AI trong chat (hub)
def dang_ky_hub(add, vault_root=None) -> None:
    async def _dung(args):
        a = args or {}
        p = Path(os.path.expanduser(str(a.get("duong_dan") or "").strip()))
        if str(a.get("du_an") or "").strip() and not str(a.get("duong_dan") or "").strip():     # video đang nằm trong một dự án Trình dựng
            try:
                dd = tv.doc(str(a["du_an"]).strip())
                ds = [m for m in dd.get("media") or [] if m.get("loai") == "video" and (not a.get("media") or m.get("id") == a.get("media"))]
                ds.sort(key=lambda m: -(m.get("dai") or 0))
                if not ds:
                    return "LOI: dự án này chưa có video nào."
                p = tv.thu_muc(dd["id"]) / "media" / ds[0]["file"]
                a.setdefault("ten", dd.get("ten") or "")
            except (ValueError, FileNotFoundError) as e:
                return "LOI: %s" % e
        if not str(p) or not p.is_file():
            return "LOI: không thấy tệp video ở duong_dan (cần đường dẫn đầy đủ tới tệp .mp4/.mov trên máy, hoặc du_an = mã dự án Trình dựng có video)."
        _VONG["vong"] = _VONG.get("vong") or asyncio.get_running_loop()
        kt = await asyncio.to_thread(kiem_tra)
        if not kt["ok"]:
            return "LOI: máy còn thiếu để dựng kiểu Studio: " + "; ".join(kt["thieu"])
        try:
            d = await asyncio.to_thread(tao, p, ten=str(a.get("ten") or ""), khung=str(a.get("khung") or "tu-dong"),
                                        yeu_cau=str(a.get("yeu_cau") or ""), nhac=str(a.get("nhac") or "knowledge-flow.mp3"),
                                        nhan_bia=str(a.get("nhan_bia") or ""), nguoi_tao=str(a.get("nguoi_lam") or "Cộng sự AI")[:60],
                                        tao_du_an=True)
        except (ValueError, FileNotFoundError) as e:
            return "LOI: %s" % e
        return ("DA_BAT_DAU: việc %s. Dựng kiểu Studio mất khoảng 5-10 phút cho video 1 phút (nghe lời, AI đặt graphic, Remotion dựng nền và từng graphic, bìa). "
                "Xong máy TỰ TẠO MỘT DỰ ÁN MỚI trong Trình dựng video (mỗi graphic một lớp sửa được, phụ đề, nhạc, SFX, ảnh bìa) để chủ mở ra kiểm và sửa. "
                "Gọi tisa_video_xem_studio với id=%s để xem tiến độ và mã dự án." % (d["id"], d["id"]))

    async def _xem(args):
        a = args or {}
        jid = str(a.get("id") or "").strip()
        if jid:
            try:
                return tom_tat(doc(jid))
            except (ValueError, FileNotFoundError) as e:
                return "LOI: %s" % e
        ds = liet_ke()[:6]
        return "\n\n".join(tom_tat(d) for d in ds) if ds else "Chưa có việc dựng kiểu Studio nào."

    add("tisa_video_dung_studio", "Dựng video người nói (talking-head, A-roll HeyGen...) thành video hoàn chỉnh theo phong cách Studio Remotion của Học Viện TISA "
        "(tím lavender nhấn cam, hook, graphic chuyển động theo từng câu, phụ đề karaoke bám lời có từ khoá, zoom câu nhấn, SFX, nhạc nền "
        "nhỏ dưới giọng, ẢNH BÌA giấy nghiêng ở khung đầu, kèm .srt). Chạy ngay trong TISA Agent, KHÔNG cần đăng nhập trình duyệt. "
        "KẾT QUẢ LÀ MỘT DỰ ÁN MỚI TRONG TRÌNH DỰNG VIDEO (không phải tệp rời): mỗi graphic Remotion là một lớp trên làn Hình (kéo, phóng to thu nhỏ, dời giờ, xoá), "
        "phụ đề karaoke là khối chữ sửa được, nhạc + SFX ở làn âm thanh, ảnh bìa ở đầu; chủ mở dự án để kiểm, sửa, rồi bấm Xuất video. "
        "Khi được giao dựng/edit video kiểu Studio/Remotion thì DÙNG CÔNG CỤ NÀY thay vì chạy skill tisa-edit-video-studio bên ngoài. "
        "Chạy nền vài phút; gọi tisa_video_xem_studio để lấy tiến độ và mã dự án.",
        {"duong_dan": {"type": "string", "description": "đường dẫn đầy đủ tới tệp video trên máy (hoặc bỏ trống và dùng du_an)"},
         "du_an": {"type": "string", "description": "mã dự án Trình dựng đang chứa video người nói (lấy video dài nhất, hoặc đúng media)"},
         "media": {"type": "string", "description": "mã media video trong du_an (tuỳ chọn)"},
         "nguoi_lam": {"type": "string", "description": "tên cộng sự đang làm, ghi vào dự án (vd 'Dựng Video')"},
         "ten": {"type": "string", "description": "tên video (tuỳ chọn)"},
         "khung": {"type": "string", "description": "tu-dong | ngang | doc (mặc định theo video nguồn)"},
         "yeu_cau": {"type": "string", "description": "yêu cầu riêng cho AI đạo diễn: thông điệp, CTA, tên sản phẩm cần đúng chính tả..."},
         "nhac": {"type": "string", "description": "tên tệp nhạc trong kho nhạc (vd knowledge-flow.mp3) hoặc 'khong'"},
         "nhan_bia": {"type": "string", "description": "chữ nhãn đỏ nhỏ trên bìa, vd 'TISABOT · AI AGENT' (tuỳ chọn)"}},
        [], _dung, effect="write")
    add("tisa_video_xem_studio", "Xem tiến độ/kết quả các việc dựng video kiểu Studio (tisa_video_dung_studio): bước đang chạy, lỗi, đường dẫn video xong, ảnh bìa, phụ đề.",
        {"id": {"type": "string", "description": "mã việc (bỏ trống = 6 việc gần nhất)"}}, [], _xem)


# ---------------------------------------------------------------- route
def gan(app, *, chu: Callable[[Any], bool], ask=None, tra, loi, cam, doc_json) -> None:
    from fastapi.responses import FileResponse, HTMLResponse

    _VONG["ask"] = ask

    @app.on_event("startup")
    async def _rm_vong():
        _VONG["vong"] = asyncio.get_running_loop()
        # việc dang dở khi TISA Agent tắt: đánh dấu để bấm chạy lại
        for d in liet_ke():
            if d.get("trang_thai") in ("cho", "dang"):
                try:
                    sua(d["id"], trang_thai="loi", loi="TISA Agent khởi động lại khi đang dựng. Bấm Dựng lại.")
                except Exception:  # noqa: BLE001
                    pass

    trang = Path(__file__).resolve().parent.parent / "dashboard" / "tisa-video" / "dung-studio.html"

    @app.get("/tisa-video/dung-studio")
    async def _rm_trang(request: Request):
        if not chu(request):
            return HTMLResponse("Cần đăng nhập TISA Agent.", status_code=401)
        try:
            return HTMLResponse(trang.read_text("utf-8"), headers={"cache-control": "no-store"})
        except OSError:
            return HTMLResponse("Thiếu trang dung-studio.html", status_code=500)

    @app.get("/tisa-video/api/remotion")
    async def _rm_ds(request: Request):
        if not chu(request):
            return cam()
        _VONG["vong"] = asyncio.get_running_loop()
        kt = await asyncio.to_thread(kiem_tra)
        du_an = []
        try:
            for x in tv.liet_ke()[:30] if hasattr(tv, "liet_ke") else []:
                try:
                    dd = tv.doc(x["id"])
                except Exception:  # noqa: BLE001
                    continue
                for m in dd.get("media") or []:
                    if m.get("loai") == "video":
                        du_an.append({"da_id": dd["id"], "da_ten": dd.get("ten") or "", "mid": m.get("id"), "ten": m.get("ten"), "dai": m.get("dai")})
        except Exception:  # noqa: BLE001
            pass
        return tra({"ok": True, "kiem_tra": kt, "viec": [_cong_khai(d) for d in liet_ke()[:40]], "nhac": ds_nhac(), "media": du_an[:60]})

    @app.get("/tisa-video/api/remotion/{jid}")
    async def _rm_mot(jid: str, request: Request):
        if not chu(request):
            return cam()
        try:
            return tra({"ok": True, "viec": _cong_khai(doc(jid))})
        except (ValueError, FileNotFoundError) as e:
            return loi(str(e), 404)

    @app.post("/tisa-video/api/remotion")
    async def _rm_tao(request: Request):
        if not chu(request):
            return cam()
        _VONG["vong"] = asyncio.get_running_loop()
        ct = request.headers.get("content-type") or ""
        try:
            if ct.startswith("multipart/"):
                if int(request.headers.get("content-length") or 0) > 4 * 1024 ** 3:
                    return loi("Tệp quá lớn (tối đa 4 GB).", 413)
                form = await request.form(max_files=1, max_fields=8)
                j = json.loads(str(form.get("du_lieu") or "{}"))
                f = form.get("tep")
                if f is None or not hasattr(f, "read"):
                    return loi("Thiếu tệp video.")
                ten_goc = os.path.basename(str(getattr(f, "filename", "") or "video.mp4"))[:160]
                duoi = os.path.splitext(ten_goc)[1].lower()
                if duoi not in DUOI_VIDEO:
                    return loi("Cần tệp video mp4/mov/m4v/mkv/webm.")
                tai = goc() / "_tai_len"
                tai.mkdir(exist_ok=True)
                dich = tai / ("%s%s" % (secrets.token_hex(5), duoi))
                with open(dich, "wb") as out:
                    while True:
                        khuc = await f.read(1024 * 1024)
                        if not khuc:
                            break
                        out.write(khuc)
                nguon = dich
                j.setdefault("ten", os.path.splitext(ten_goc)[0])
            else:
                j = await doc_json(request)
                da_id, mid = str(j.get("da_id") or ""), str(j.get("mid") or "")
                dd = tv.doc(da_id)
                m = next((x for x in dd.get("media") or [] if x.get("id") == mid), None)
                if not m:
                    return loi("Không thấy video trong dự án.", 404)
                nguon = tv.thu_muc(da_id) / "media" / m["file"]
                j.setdefault("ten", os.path.splitext(m.get("ten") or "video")[0])
            d = await asyncio.to_thread(tao, nguon, ten=str(j.get("ten") or ""), khung=str(j.get("khung") or "tu-dong"),
                                        yeu_cau=str(j.get("yeu_cau") or ""), nhac=str(j.get("nhac") or ""), nhan_bia=str(j.get("nhan_bia") or ""))
        except (ValueError, FileNotFoundError, json.JSONDecodeError) as e:
            return loi(str(e))
        return tra({"ok": True, "viec": _cong_khai(d)})

    @app.post("/tisa-video/api/remotion/{jid}/huy")
    async def _rm_huy(jid: str, request: Request):
        if not chu(request):
            return cam()
        try:
            return tra({"ok": True, "viec": _cong_khai(await asyncio.to_thread(huy, jid))})
        except (ValueError, FileNotFoundError) as e:
            return loi(str(e), 404)

    @app.post("/tisa-video/api/remotion/{jid}/lai")
    async def _rm_lai(jid: str, request: Request):
        """Dựng lại từ đầu (AI lên kế hoạch mới) với cùng video và lựa chọn."""
        if not chu(request):
            return cam()
        _VONG["vong"] = asyncio.get_running_loop()
        try:
            d = doc(jid)
            if d.get("trang_thai") in ("cho", "dang"):
                return loi("Việc đang chạy.")
            j = await doc_json(request)
            if "yeu_cau" in j:
                d["yeu_cau"] = str(j.get("yeu_cau") or "")[:2000]
            t = thu(jid)
            for p in ("plan.json", "order.json"):
                (t / p).unlink(missing_ok=True)
            for p in ("props", "rend", "sec", "kar"):
                shutil.rmtree(t / p, ignore_errors=True)
            d.update(trang_thai="cho", buoc=0, buoc_ten="Đang xếp hàng", phan_tram=0, loi="", huy=False, ket_qua=None, bia_sua={}, nhat_ky=[])
            ghi(d)
            xep_hang(jid)
            return tra({"ok": True, "viec": _cong_khai(d)})
        except (ValueError, FileNotFoundError) as e:
            return loi(str(e), 404)

    @app.post("/tisa-video/api/remotion/{jid}/bia")
    async def _rm_bia(jid: str, request: Request):
        if not chu(request):
            return cam()
        try:
            j = await doc_json(request)
            doc(jid)
            threading.Thread(target=lam_lai_bia, args=(jid, j), daemon=True).start()
            return tra({"ok": True})
        except (ValueError, FileNotFoundError) as e:
            return loi(str(e))

    @app.post("/tisa-video/api/remotion/{jid}/vao-du-an")
    async def _rm_vao_du_an(jid: str, request: Request):
        """V4.20: đưa kết quả vào dự án Trình dựng thành từng lớp (thay timeline của dự án da_id). Trả cả dự án đã lưu để trang áp vào."""
        if not chu(request):
            return cam()
        try:
            j = await doc_json(request)
            d = doc(jid)
            kq = d.get("ket_qua") or {}
            if d.get("trang_thai") != "xong" or not kq.get("lop"):
                return loi("Video chưa dựng xong.")
            da = await asyncio.to_thread(lap_du_an, jid, str(j.get("da_id") or "") or None)
            return tra({"ok": True, "du_an": da})
        except (ValueError, FileNotFoundError) as e:
            return loi(str(e), 404)

    @app.post("/tisa-video/api/remotion/{jid}/xoa")
    async def _rm_xoa(jid: str, request: Request):
        if not chu(request):
            return cam()
        try:
            d = doc(jid)
            if d.get("trang_thai") in ("cho", "dang"):
                return loi("Đang dựng, bấm Huỷ trước.")
            nguon = Path(d.get("nguon") or "")
            shutil.rmtree(thu(jid), ignore_errors=True)
            if nguon.parent == goc() / "_tai_len":
                nguon.unlink(missing_ok=True)
            return tra({"ok": True})
        except (ValueError, FileNotFoundError) as e:
            return loi(str(e), 404)

    @app.get("/tisa-video/api/remotion/{jid}/tep/{ten}")
    async def _rm_tep(jid: str, ten: str, request: Request):
        if not chu(request):
            return cam()
        if not TEP_RE.match(ten or ""):
            return loi("Tên tệp không hợp lệ.")
        try:
            p = thu(jid) / "ra" / ten
        except ValueError as e:
            return loi(str(e))
        if not p.is_file() or ten.startswith("_"):
            return loi("Không thấy tệp.", 404)
        tai = request.query_params.get("tai") == "1"
        return FileResponse(p, filename=ten if tai else None, headers={"cache-control": "private, no-store"},
                            content_disposition_type="attachment" if tai else "inline")
