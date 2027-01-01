# -*- coding: utf-8 -*-
"""Dựng kiểu Studio (V4.15): phần chạy bằng Python của bộ dựng Remotion (cần sherpa_onnx, numpy, soundfile, scipy, Pillow).

TISA Agent (server/tisa_video_remotion.py) gọi tệp này bằng Python của skill tisa-edit-video-studio, KHÔNG import trong server.
  python tisa_video_remotion_dung.py props <thư mục việc>   kế hoạch AI (plan.json) -> props/{sid}.json, rend/{sid}.wav, rend/{sid}_sfx.json
  python tisa_video_remotion_dung.py bia   <thư mục việc>   chọn khung mặt nét nhất ở đoạn đầu + ghép tờ giấy tiêu đề -> bia.png
  python tisa_video_remotion_dung.py ghep  <thư mục việc>   1 khung bìa + các cảnh Remotion + giọng/nhạc/SFX -> ra/<tên>_master.mp4, .srt
  python tisa_video_remotion_dung.py lop   <thư mục việc>   (V4.20) video nền + từng graphic trong suốt + phụ đề/SFX/nhạc -> ra/lop.json cho Trình dựng
Biến môi trường: TISA_SKILL (thư mục skill), TISA_WORK (= thư mục việc), TISA_ASR_MODEL, TISA_FONTS, TISA_FF (ffmpeg).
Cách làm theo mẫu video Studio Remotion Học Viện TISA dựng 06/12/2026.
"""
import json
import os
import re
import subprocess
import sys

MODE, W = sys.argv[1], os.path.abspath(sys.argv[2])
SK = os.environ["TISA_SKILL"]
sys.path.insert(0, os.path.join(SK, "pipeline"))
FF = os.environ.get("TISA_FF") or "ffmpeg"
FPS = 30
SFX_OK = {"whoosh", "pop", "impact", "ding", "riser"}
MODES = {"S5": {"full", "left", "right", "pipL", "pipR", "hide"}, "S4": {"full", "low", "split", "pip", "hide"}}
LOAI = {"S5": {"badge", "pill", "title", "chips", "flow", "tag", "stamp", "cta", "logo"},
        "S4": {"badge", "pill", "title", "chips", "flow", "tag", "stamp", "cta", "logo"}}


def F(t):
    return int(round(t * FPS))


def doc(ten):
    with open(os.path.join(W, ten), encoding="utf-8") as f:
        return json.load(f)


def ghi(ten, d):
    p = os.path.join(W, ten)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8") as f:
        json.dump(d, f, ensure_ascii=False)


def run(*a):
    subprocess.run(a, check=True, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)


# ---------------------------------------------------------------- props
def lam_props():
    import numpy as np
    import soundfile as sf
    from build_lib import karaoke, pub
    plan = doc("plan.json")
    words = doc("words.json")
    meta = doc("sec/meta.json")
    viec = doc("viec.json")
    K = viec.get("comp") or "S5"
    jid = viec["id"]
    durs = {}
    order = []
    for d in plan["doan"]:
        sid = d["id"]
        if sid not in meta:
            continue
        tl = meta[sid]["tl"]
        nf = max(1, F(meta[sid]["dur"]))
        i_cuoi = d["i1"]

        def fr(i, tl=tl, nf=nf):
            i = max(0, min(len(words) - 1, int(i)))
            t = float(words[i][1])
            for p in tl:
                if t < p["src1"]:
                    return max(0, min(nf - 1, F(p["out0"] + max(0.0, t - p["src0"]) / p["sp"])))
            return nf - 1

        def het(i, fr=fr, nf=nf, i_cuoi=i_cuoi):
            i = int(i)
            return nf if i >= i_cuoi else max(1, fr(i + 1))

        def doi(x):
            """Đổi mốc theo chỉ số từ (w0/w1) sang khung hình (f0/f1), cả trong items/nodes."""
            if isinstance(x, list):
                return [doi(v) for v in x]
            if not isinstance(x, dict):
                return x
            o = {}
            for k, v in x.items():
                if k == "w0":
                    o["f0"] = fr(v)
                elif k == "w1":
                    o["f1"] = het(v)
                elif k in ("f0", "f1"):
                    continue          # AI chỉ được đặt mốc theo từ
                else:
                    o[k] = doi(v)
            return o

        els = []
        sfx = []
        for e in d.get("graphic") or []:
            if not isinstance(e, dict) or e.get("type") not in LOAI[K]:
                continue
            e = doi(e)
            e.setdefault("f0", 0)
            e["f1"] = min(nf, int(e.get("f1") or nf))
            if e["f1"] - e["f0"] < 12:
                continue
            e.setdefault("z", 2)
            if e["type"] == "logo":
                e["src"] = "s3/logo_vio.png"
            els.append(e)
        for s in d.get("sfx") or []:
            try:
                w, ten, g = s[0], str(s[1]), float(s[2] if len(s) > 2 else 0.4)
            except Exception:  # noqa: BLE001
                continue
            if ten in SFX_OK:
                sfx.append([fr(w) / FPS, ten, max(0.1, min(0.7, g))])
        if not sfx:      # AI quên tiếng: mỗi graphic hiện ra có một tiếng nhẹ, con dấu thì "impact"
            for e in els:
                sfx.append([e["f0"] / FPS, "impact" if e["type"] == "stamp" else ("whoosh" if e["type"] == "title" else "pop"), 0.4])
        modes = []
        for m in d.get("bo_cuc") or []:
            try:
                i, ten = m[0], str(m[1])
            except Exception:  # noqa: BLE001
                continue
            if ten in MODES[K]:
                f = 0 if not modes else fr(i)
                if not modes or f > modes[-1][0] + 20:
                    modes.append([f, ten])
        if not modes:
            modes = [[0, "full"]]
        modes[0][0] = 0
        # Mặt dạt sang bên / thu nhỏ thì chỗ trống PHẢI có graphic lớn lấp; không có (hoặc quá ít) thì về toàn khung, khỏi lộ nền trống.
        lon = [e for e in els if e["type"] in ("title", "flow", "chips", "cta", "logo")]
        for k, m in enumerate(modes):
            if m[1] == "full":
                continue
            a, b = m[0], (modes[k + 1][0] if k + 1 < len(modes) else nf)
            phu = [0] * max(1, b - a)
            for e in lon:
                for f in range(max(a, e["f0"]), min(b, e["f1"])):
                    phu[f - a] = 1
            if sum(phu) < 0.55 * len(phu):
                m[1] = "full"
        gon = []
        for m in modes:
            if not gon or gon[-1][1] != m[1]:
                gon.append(m)
        modes = gon
        head = pub(os.path.join(W, "sec", sid + "_head.mp4"), "tv_%s/%s_head.mp4" % (jid, sid))
        cuts = [0] + [F(p["out0"]) for p in tl[1:] if F(p["out0"]) > 0]
        text = str(d.get("loi") or "").strip()
        subs, emph = None, []
        if text:
            if K == "S5":
                yfn = lambda f: 1008  # noqa: E731
            else:
                def yfn(f, modes=modes):
                    m = modes[0]
                    for mm in modes:
                        if f >= mm[0]:
                            m = mm
                    return {"split": 860}.get(m[1], 1440)
            subs, emph = karaoke(text, os.path.join(W, "sec", sid + ".wav"), "%s_%s" % (jid, sid), nf / FPS, yfn)
        props = dict(sid=sid, frames=nf, head=head, headModes=modes, cuts=cuts, emph=emph, els=els, subs=subs)
        if viec.get("mat"):
            props["face"] = viec["mat"]
        ghi("props/%s.json" % sid, props)
        au, sr = sf.read(os.path.join(W, "sec", sid + ".wav"), dtype="float32")
        if au.ndim > 1:
            au = au.mean(1)
        if sr != 48000:
            from scipy.signal import resample_poly
            au = resample_poly(au, 48000, sr).astype(np.float32)
        N = int(round(nf / FPS * 48000))
        au = np.pad(au, (0, max(0, N - len(au))))[:N]
        sf.write(os.path.join(W, "rend", sid + ".wav"), au, 48000, subtype="PCM_16")
        ghi("rend/%s_sfx.json" % sid, sfx)
        durs[sid] = nf / FPS
        order.append(sid)
        print("PROPS %s %d khung, %d graphic" % (sid, nf, len(els)), flush=True)
    ghi("rend/durations.json", durs)
    ghi("order.json", order)


# ---------------------------------------------------------------- bìa
def _fonts():
    from PIL import ImageFont
    D = os.environ.get("TISA_FONTS", "")
    files = ["montserrat-vietnamese.woff2", "montserrat-latin-ext.woff2", "montserrat-latin.woff2"]
    cache = {}

    def fonts(size, w):
        k = (size, w)
        if k not in cache:
            L = []
            for f in files:
                ft = ImageFont.truetype(os.path.join(D, f), size)
                try:
                    ft.set_variation_by_axes([w])
                except Exception:  # noqa: BLE001
                    pass
                L.append(ft)
            cache[k] = L
        return cache[k]

    def pick(ch, size, w):
        L = fonts(size, w)
        if ch == " ":
            return L[2]
        nd = L[0].getmask("\uffff").getbbox()
        for ft in L:
            bb = ft.getmask(ch).getbbox()
            if bb and bb != nd:
                return ft
        return L[2]

    def width(t, size, w):
        return sum(pick(c, size, w).getlength(c) for c in t)

    def draw(d, xy, t, size, w, fill, sp=0):
        x, y = xy
        for c in t:
            ft = pick(c, size, w)
            d.text((x, y), c, font=ft, fill=fill)
            x += ft.getlength(c) + sp
    return width, draw


def _khung_net(head, dai):
    """Khung nét nhất (mặt rõ, không nhòe) trong 0,4-4 giây đầu của đoạn mở đầu."""
    from PIL import Image, ImageFilter, ImageStat
    tot, diem = None, -1.0
    t = 0.4
    while t < min(4.2, max(0.5, dai - 0.2)):
        p = os.path.join(W, "_k_%.1f.jpg" % t)
        try:
            run(FF, "-v", "error", "-y", "-ss", "%.2f" % t, "-i", head, "-frames:v", "1", "-q:v", "2", p)
            im = Image.open(p).convert("L")
            w, h = im.size
            vung = im.crop((w // 4, h // 8, w * 3 // 4, h * 5 // 8))
            s = ImageStat.Stat(vung.filter(ImageFilter.FIND_EDGES)).var[0]
            if s > diem:
                tot, diem = p, s
        except Exception:  # noqa: BLE001
            pass
        t += 0.6
    return tot


def lam_bia():
    from PIL import Image, ImageDraw, ImageFilter
    viec = doc("viec.json")
    plan = doc("plan.json")
    b = dict(plan.get("bia") or {})
    b.update(viec.get("bia_sua") or {})
    K = viec.get("comp") or "S5"
    WW, HH = (1920, 1080) if K == "S5" else (1080, 1920)
    order = doc("order.json")
    meta = doc("sec/meta.json")
    head = os.path.join(W, "sec", order[0] + "_head.mp4")
    p = _khung_net(head, meta[order[0]]["dur"])
    nen = Image.open(p).convert("RGBA").resize((WW, HH)) if p else Image.new("RGBA", (WW, HH), (30, 20, 82, 255))
    width, draw = _fonts()
    S = 2
    nhan = str(b.get("nhan") or "").strip()[:34]
    dong = [str(x).strip()[:22] for x in (b.get("dong") or []) if str(x).strip()][:3] or ["VIDEO MỚI"]
    yc = str(b.get("y_chinh") or "").strip()[:48]
    ts = (84 if K == "S5" else 80) * S
    ls, ps = 27 * S, 29 * S
    rong = max([width(x, ts, 900) - len(x) * S for x in dong] + [width(nhan, ls, 800) + 70 * S, width(yc, ps, 800) + 52 * S if yc else 0])
    pw = int(min((WW - 120) * S, max(560 * S, rong + 80 * S)))
    ph = int((108 + 88 * len(dong) + (110 if yc else 30)) * S) + (0 if nhan else -60 * S)
    paper = Image.new("RGBA", (pw + 200, ph + 200), (0, 0, 0, 0))
    d = ImageDraw.Draw(paper)
    ox, oy = 100, 100
    d.rounded_rectangle((ox, oy, ox + pw, oy + ph), radius=14 * S, fill=(251, 248, 239, 255), outline=(225, 218, 200, 255), width=2)
    y = oy + 40 * S
    if nhan:
        lw = width(nhan, ls, 800) + len(nhan) * 1.5 * S + 40 * S
        d.rounded_rectangle((ox + 40 * S, oy + 36 * S, ox + 40 * S + lw, oy + 88 * S), radius=8 * S, fill=(229, 38, 43, 255))
        draw(d, (ox + 58 * S, oy + 44 * S), nhan, ls, 800, (255, 255, 255, 255), sp=1.5 * S)
        y = oy + 108 * S
    for k, x in enumerate(dong):
        draw(d, (ox + 40 * S, y + 88 * S * k), x, ts, 900, (91, 46, 229, 255) if k % 2 else (20, 16, 46, 255), sp=-1 * S)
    if yc:
        pwid = width(yc, ps, 800) + 52 * S
        py = oy + ph - 92 * S
        d.rounded_rectangle((ox + 40 * S, py, ox + 40 * S + pwid, py + 52 * S), radius=26 * S, fill=(30, 20, 82, 255))
        draw(d, (ox + 66 * S, py + 9 * S), yc, ps, 800, (255, 255, 255, 255))
    sh = Image.new("RGBA", paper.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((ox + 6 * S, oy + 22 * S, ox + pw + 6 * S, oy + ph + 22 * S), radius=14 * S, fill=(30, 20, 82, 110))
    sh = sh.filter(ImageFilter.GaussianBlur(22 * S))
    tape = Image.new("RGBA", paper.size, (0, 0, 0, 0))
    ImageDraw.Draw(tape).rounded_rectangle((ox + pw // 2 - 60 * S, oy - 22 * S, ox + pw // 2 + 60 * S, oy + 16 * S), radius=3 * S, fill=(255, 106, 26, 235))
    comp = Image.alpha_composite(Image.alpha_composite(sh, paper), tape)
    trai = str(b.get("vi_tri") or "").lower() in ("trai", "trái", "left")
    comp = comp.rotate(3 if not trai else -3, resample=Image.BICUBIC, expand=True)
    comp = comp.resize((comp.width // S, comp.height // S), Image.LANCZOS)
    if K == "S5":
        x = 40 - 60 if trai else WW - comp.width + 20
        y = 10
    else:
        x = (WW - comp.width) // 2
        y = 1180 if str(b.get("vi_tri") or "") != "tren" else 150
    nen.alpha_composite(comp, (max(-60, x), max(0, min(HH - comp.height, y))))
    nen.convert("RGB").save(os.path.join(W, "ra", "bia.png"), quality=95)
    for f in os.listdir(W):
        if f.startswith("_k_"):
            os.remove(os.path.join(W, f))
    print("BIA xong", flush=True)


# ---------------------------------------------------------------- ghép
def lam_ghep():
    import numpy as np
    import scipy.signal as ss
    import soundfile as sf
    import tempfile
    viec = doc("viec.json")
    K = viec.get("comp") or "S5"
    WW, HH = (1920, 1080) if K == "S5" else (1080, 1920)
    SFX = os.path.join(SK, "assets", "sfx")
    RE = os.path.join(W, "rend")
    OUT = os.path.join(W, "ra")
    SR = 48000
    ORDER = doc("order.json")
    dur = doc("rend/durations.json")
    CF = 1 / FPS          # đúng 1 khung ảnh bìa ở đầu, giọng/phụ đề lùi theo

    def load(p):
        if not p.lower().endswith(".wav"):
            t = tempfile.mktemp(suffix=".wav")
            run(FF, "-v", "error", "-y", "-i", p, "-ar", str(SR), "-ac", "1", t)
            x, sr = sf.read(t, dtype="float32")
            os.remove(t)
        else:
            x, sr = sf.read(p, dtype="float32")
        if x.ndim > 1:
            x = x.mean(1)
        if sr != SR:
            x = ss.resample_poly(x, SR, sr).astype(np.float32)
        return x

    def norm(v, tg=0.11):
        nz = v[np.abs(v) > 2e-3]
        return v if len(nz) < 2000 else v * (tg / np.sqrt(np.mean(nz ** 2)))
    starts, t = {}, 0.0
    for s in ORDER:
        starts[s] = t
        t += dur[s]
    total = t
    N = int(round(total * SR))
    voice = np.zeros(N, np.float32)
    for s in ORDER:
        v = norm(load(os.path.join(RE, s + ".wav")))
        i = int(round(starts[s] * SR))
        j = min(N, i + len(v))
        voice[i:j] += v[:j - i]
    sfx = np.zeros(N, np.float32)
    cache = {}

    def put(n, at, g):
        if n not in cache:
            cache[n] = load(os.path.join(SFX, n + ".wav"))
        x = cache[n] * g
        i = int(at * SR)
        if i < 0:
            x = x[-i:]
            i = 0
        j = min(N, i + len(x))
        if j > i:
            sfx[i:j] += x[:j - i]
    for s in ORDER:
        ev = doc("rend/%s_sfx.json" % s)
        st = starts[s]
        if s != ORDER[0] and not any(e[0] < 0.2 for e in ev):
            put("whoosh", st - 0.1, 0.4)
        last = {}
        for (tt, n, g) in ev:
            if n in last and tt - last[n] < 0.12:
                continue
            last[n] = tt
            put(n, st + tt, g)
    mix = voice + sfx * 0.55
    nhac = viec.get("nhac_tep") or ""
    if nhac and os.path.isfile(nhac):
        m = load(nhac)
        nz = np.where(np.abs(m) > 1e-3)[0]
        if len(nz):
            m = m[nz[0]:nz[-1] + 1]
        xf = int(2.5 * SR)
        bed = m.copy()
        while len(bed) < N + SR:
            seg = m[int(min(8 * SR, len(m) // 3)):]
            fade = np.linspace(0, 1, xf)
            bed[-xf:] = bed[-xf:] * (1 - fade) + seg[:xf] * fade
            bed = np.concatenate([bed, seg[xf:]])
        bed = bed[:N]
        bed *= 0.075 / max(1e-6, np.sqrt(np.mean(bed ** 2)))
        fo = int(2.0 * SR)
        bed[-fo:] *= np.linspace(1, 0, fo)
        fi = int(0.15 * SR)
        bed[:fi] *= np.linspace(0, 1, fi)
        hop = 480
        v = np.abs(voice[:N // hop * hop]).reshape(-1, hop).max(1)
        env = np.zeros_like(v)
        e = 0
        for i, val in enumerate(v):
            e = e + (0.5 if val > e else 0.05) * (val - e)
            env[i] = e
        duck = np.where(env > 0.02, 0.34, 1.0)
        g = np.repeat(np.convolve(duck, np.ones(15) / 15, mode="same"), hop)
        g = np.pad(g, (0, N - len(g)), constant_values=1.0)[:N]
        boost = np.ones(N, np.float32)
        if re.search(r"cta|ket|end", ORDER[-1]):
            boost[int(starts[ORDER[-1]] * SR):] = 1.8
        mix = mix + bed * g * boost
    mix = np.concatenate([np.zeros(int(round(CF * SR)), np.float32), mix])
    tmpx = os.path.join(OUT, "_mix.wav")
    sf.write(tmpx, np.clip(mix, -1, 1).astype(np.float32), SR, subtype="FLOAT")
    bia = os.path.join(OUT, "bia.png")
    cov = os.path.join(OUT, "_bia.mp4")
    run(FF, "-v", "error", "-y", "-loop", "1", "-i", bia, "-frames:v", "1", "-r", "30", "-vf", "scale=%d:%d,format=yuv420p" % (WW, HH),
        "-c:v", "libx264", "-crf", "14", "-pix_fmt", "yuv420p", cov)
    T = total + CF
    ten = viec.get("ten_tep") or "video"
    master = os.path.join(OUT, ten + "_master.mp4")
    ins = []
    for p in [cov] + [os.path.join(RE, s + ".mp4") for s in ORDER]:
        ins += ["-i", p]
    n_ = len(ORDER) + 1
    mau = "0xF1ECFF" if K == "S5" else "0x1E1452"
    fc = "".join("[%d:v]fps=30,setpts=PTS-STARTPTS,format=yuv420p[v%d];" % (i, i) for i in range(n_)) + "".join("[v%d]" % i for i in range(n_)) + \
        "concat=n=%d:v=1:a=0[c];[c]fade=t=out:st=%.3f:d=1.8:color=%s[o]" % (n_, max(0.0, T - 1.8), mau)
    run(FF, "-v", "error", "-y", *ins, "-i", tmpx, "-filter_complex", fc, "-map", "[o]", "-map", "%d:a" % n_, "-c:v", "libx264", "-preset", "medium", "-crf", "17",
        "-maxrate", "10M", "-bufsize", "20M", "-pix_fmt", "yuv420p", "-r", "30", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac",
        "-b:a", "192k", "-movflags", "+faststart", "-t", "%.3f" % T, master)
    os.remove(tmpx)
    os.remove(cov)

    def ts(x):
        ms = int(round(x * 1000))
        return "%02d:%02d:%02d,%03d" % (ms // 3600000, ms % 3600000 // 60000, ms % 60000 // 1000, ms % 1000)
    n = 1
    out = []
    for s in ORDER:
        pj = doc("props/%s.json" % s)
        for ln in (pj.get("subs") or []):
            out.append("%d\n%s --> %s\n%s\n" % (n, ts(CF + starts[s] + ln["f0"] / 30), ts(CF + starts[s] + ln["f1"] / 30), " ".join(w["w"] for w in ln["words"])))
            n += 1
    with open(os.path.join(OUT, ten + ".srt"), "w", encoding="utf-8") as f:
        f.write("\n".join(out))
    r = subprocess.run([FF, "-hide_banner", "-nostats", "-i", master, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace")
    lufs = re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr)
    print("GHEP xong %.2f giây, %s LUFS" % (T, lufs[-1] if lufs else "?"), flush=True)
    ghi("ra/ket_qua.json", {"video": os.path.basename(master), "srt": ten + ".srt", "bia": "bia.png", "dai": round(T, 2), "lufs": lufs[-1] if lufs else ""})


# ---------------------------------------------------------------- V4.20: đóng gói thành lớp cho Trình dựng video
def _khung_bao(tep, WW, HH):
    """Khung bao các điểm có hình (alpha > 0) qua mọi khung hình của một lớp trong suốt. Trả (x, y, w, h) hoặc None."""
    import numpy as np
    sc = 4
    w, h = WW // sc, HH // sc
    r = subprocess.run([FF, "-v", "error", "-i", tep, "-vf", "fps=10,scale=%d:%d,format=rgba" % (w, h), "-f", "rawvideo", "-"],
                       capture_output=True, check=True)
    a = np.frombuffer(r.stdout, np.uint8)
    n = len(a) // (w * h * 4)
    if not n:
        return None
    al = a[:n * w * h * 4].reshape(n, h, w, 4)[..., 3].max(0)
    ys, xs = np.where(al > 6)
    if not len(xs):
        return None
    pad = 14
    x0 = max(0, xs.min() * sc - pad)
    y0 = max(0, ys.min() * sc - pad)
    x1 = min(WW, (xs.max() + 1) * sc + pad)
    y1 = min(HH, (ys.max() + 1) * sc + pad)
    x0 -= x0 % 2
    y0 -= y0 % 2
    ww = (x1 - x0) // 2 * 2
    hh = (y1 - y0) // 2 * 2
    return (int(x0), int(y0), int(ww), int(hh)) if ww >= 8 and hh >= 8 else None


def lam_lop():
    import numpy as np
    import soundfile as sf
    viec = doc("viec.json")
    K = viec.get("comp") or "S5"
    WW, HH = (1920, 1080) if K == "S5" else (1080, 1920)
    RE = os.path.join(W, "rend")
    OUT = os.path.join(W, "ra")
    os.makedirs(OUT, exist_ok=True)
    ORDER = doc("order.json")
    dur = doc("rend/durations.json")
    jobs = doc("lop_jobs.json") if os.path.isfile(os.path.join(W, "lop_jobs.json")) else []
    starts, t = {}, 0.0
    for s in ORDER:
        starts[s] = t
        t += dur[s]
    total = t
    # 1. video nền: người nói + nền tím, không graphic, không phụ đề; tiếng = giọng đã cắt (chuẩn -16 LUFS)
    SR = 48000
    voice = np.zeros(int(round(total * SR)), np.float32)
    for s in ORDER:
        v, sr = sf.read(os.path.join(RE, s + ".wav"), dtype="float32")
        if v.ndim > 1:
            v = v.mean(1)
        i = int(round(starts[s] * SR))
        j = min(len(voice), i + len(v))
        voice[i:j] += v[:j - i]
    wav = os.path.join(OUT, "_giong.wav")
    sf.write(wav, np.clip(voice, -1, 1), SR, subtype="PCM_16")
    ins = []
    for s in ORDER:
        ins += ["-i", os.path.join(W, "rend_nen", s + ".mp4")]
    n_ = len(ORDER)
    fc = "".join("[%d:v]fps=30,setpts=PTS-STARTPTS,format=yuv420p[v%d];" % (i, i) for i in range(n_)) + "".join("[v%d]" % i for i in range(n_)) + \
        "concat=n=%d:v=1:a=0[o]" % n_
    nen = os.path.join(OUT, "nen.mp4")
    run(FF, "-v", "error", "-y", *ins, "-i", wav, "-filter_complex", fc, "-map", "[o]", "-map", "%d:a" % n_, "-c:v", "libx264", "-preset", "medium",
        "-crf", "17", "-pix_fmt", "yuv420p", "-r", "30", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k",
        "-movflags", "+faststart", "-t", "%.3f" % total, nen)
    os.remove(wav)
    # 2. mỗi graphic: cắt sát khung bao, nén VP9 có alpha (.webm) để trình duyệt xem trước và máy xuất đều đọc được
    lop = []
    for j in jobs:
        src = j["out"]
        if not os.path.isfile(src):
            continue
        kb = _khung_bao(src, WW, HH)
        if not kb:
            os.remove(src)
            continue
        x, y, w, h = kb
        ten = "lop_%s.webm" % j["id"]
        run(FF, "-v", "error", "-y", "-i", src, "-vf", "crop=%d:%d:%d:%d,format=yuva420p" % (w, h, x, y), "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p",
            "-b:v", "0", "-crf", "30", "-deadline", "good", "-cpu-used", "5", "-row-mt", "1", "-auto-alt-ref", "0", "-an", os.path.join(OUT, ten))
        os.remove(src)
        lop.append({"tep": ten, "t": round(starts[j["sid"]] + j["f0"] / FPS, 3), "dai": round((j["f1"] - j["f0"]) / FPS, 3),
                    "x": round((x + w / 2) / WW, 4), "y": round((y + h / 2) / HH, 4), "rong": round(w / WW, 4), "w": int(w), "h": int(h), "loai": j.get("type") or "",
                    "ten": j.get("ten") or ""})
        print("LOP cat %s %dx%d" % (j["id"], w, h), flush=True)
    # 3. phụ đề karaoke (giây tuyệt đối), SFX, nhạc
    phu_de = []
    for s in ORDER:
        pj = doc("props/%s.json" % s)
        for ln in (pj.get("subs") or []):
            a0 = starts[s] + ln["f0"] / FPS
            phu_de.append({"bd": round(a0, 3), "dai": round((ln["f1"] - ln["f0"]) / FPS, 3), "y": round(float(ln.get("y") or HH * 0.9) / HH, 4),
                           "tu": [{"w": w["w"], "a": round(w["f0"] / FPS - ln["f0"] / FPS, 3), "b": round(w["f1"] / FPS - ln["f0"] / FPS, 3),
                                   **({"n": 1} if w.get("key") else {})} for w in ln["words"]]})
    sfx = []
    for s in ORDER:
        ev = doc("rend/%s_sfx.json" % s)
        st = starts[s]
        if s != ORDER[0] and not any(e[0] < 0.2 for e in ev):
            sfx.append([round(max(0.0, st - 0.1), 3), "whoosh", 0.4])
        last = {}
        for (tt, n, g) in ev:
            if n in last and tt - last[n] < 0.12:
                continue
            last[n] = tt
            sfx.append([round(st + tt, 3), n, round(float(g), 3)])

    def ts(x):
        ms = int(round(x * 1000))
        return "%02d:%02d:%02d,%03d" % (ms // 3600000, ms % 3600000 // 60000, ms % 60000 // 1000, ms % 1000)
    ten = viec.get("ten_tep") or "video"
    with open(os.path.join(OUT, ten + ".srt"), "w", encoding="utf-8") as f:
        f.write("\n".join("%d\n%s --> %s\n%s\n" % (i + 1, ts(p["bd"]), ts(p["bd"] + p["dai"]), " ".join(w["w"] for w in p["tu"])) for i, p in enumerate(phu_de)))
    ghi("ra/lop.json", {"khung": [WW, HH], "dai": round(total, 3), "nen": "nen.mp4", "lop": lop, "phu_de": phu_de, "sfx": sfx,
                        "nhac": viec.get("nhac_tep") or "", "bia": "bia.png", "srt": ten + ".srt", "comp": K})
    ghi("ra/ket_qua.json", {"lop": "lop.json", "video": "nen.mp4", "srt": ten + ".srt", "bia": "bia.png", "dai": round(total, 2), "lufs": "", "so_lop": len(lop)})
    print("LOP dong goi xong: %d graphic, %d dòng phụ đề, %d SFX" % (len(lop), len(phu_de), len(sfx)), flush=True)


if __name__ == "__main__":
    {"props": lam_props, "bia": lam_bia, "ghep": lam_ghep, "lop": lam_lop}[MODE]()
