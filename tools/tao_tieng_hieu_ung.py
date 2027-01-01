#!/usr/bin/env python3
"""Tạo 41 hiệu ứng âm kèm sẵn của mục Dựng video (dashboard/tisa-video/sfx/*.mp3) bằng công thức, không lấy mẫu từ đâu cả.

Tiếng do chính đoạn mã này tổng hợp nên phát hành cùng TISA Agent được, dùng cả cho video quảng cáo.
Chạy lại khi muốn chỉnh: python3 tools/tao_tieng_hieu_ung.py [thư-mục-ra]   (cần ffmpeg để nén mp3)
"""
import json
import math
import random
import shutil
import subprocess
import sys
import tempfile
import wave
from array import array
from pathlib import Path

SR = 44100
TAU = 2 * math.pi


def im(dai):
    return [0.0] * int(dai * SR)


def tron(nen, lop, luc=0.0, am=1.0):
    """Cộng `lop` vào `nen` tại giây `luc`."""
    d = int(luc * SR)
    for i, v in enumerate(lop):
        if d + i < len(nen):
            nen[d + i] += v * am
    return nen


def bien(t, dai, vao=0.004, ra=0.02):
    """Vào, ra mềm để không lụp bụp ở hai đầu."""
    return min(1.0, t / vao if vao else 1.0, max(0.0, (dai - t) / ra) if ra else 1.0)


def am(dai, tan, tat=8.0, hoa=((1, 1.0),), vao=0.003, rung=0.0):
    """Âm có cao độ. `tan`: số Hz hoặc hàm theo giây. `tat`: tốc độ tắt dần. `hoa`: các bội âm (hệ số, độ to)."""
    f = tan if callable(tan) else (lambda t: tan)
    ra, ph = [], 0.0
    for i in range(int(dai * SR)):
        t = i / SR
        ph += TAU * f(t) / SR
        v = sum(a * math.sin(ph * h) * math.exp(-tat * (0.6 + 0.4 * h) * t) for h, a in hoa)
        ra.append(v * bien(t, dai, vao) * (1 + rung * math.sin(TAU * 6 * t)))
    return ra


def gio(dai, tan, hinh, q=1.2, hat=1):
    """Tiếng gió: nhiễu trắng qua bộ lọc dải có tâm `tan(t)` Hz, độ to theo `hinh(t)` (0..1)."""
    r = random.Random(hat)
    thap = dai_ = 0.0
    ra = []
    for i in range(int(dai * SR)):
        t = i / SR
        g = 2 * math.sin(math.pi * min(tan(t), SR / 6.5) / SR)
        cao = r.uniform(-1, 1) - thap - dai_ / q
        dai_ += g * cao
        thap += g * dai_
        ra.append(dai_ * hinh(t) * bien(t, dai, 0.006, 0.03))
    return ra


def doi(ds):
    m = max((abs(v) for v in ds), default=0) or 1.0
    return [v / m for v in ds]


def chuong(dai, goc, tat=6.0, am_=1.0):
    return [v * am_ for v in am(dai, goc, tat, ((1, 1.0), (2.0, 0.45), (2.76, 0.32), (4.07, 0.16), (5.4, 0.1)), 0.002)]


def vut(dai, f1, f2, dinh=0.45, q=1.4, hat=1):
    """Tiếng vút: gió quét từ f1 lên (xuống) f2, to nhất ở `dinh` phần thời lượng."""
    def tan(t):
        return f1 * (f2 / f1) ** (t / dai)

    def hinh(t):
        x = t / dai
        return (x / dinh) ** 2 if x < dinh else max(0.0, 1 - (x - dinh) / (1 - dinh)) ** 1.7
    return doi(gio(dai, tan, hinh, q, hat))


def dap(dai, f1, f2, tat, on=0.25, hat=3):
    """Tiếng đập: trầm rơi nhanh từ f1 xuống f2, thêm chút sạn lúc chạm."""
    k = doi(am(dai, lambda t: f2 + (f1 - f2) * math.exp(-t * 28), tat, ((1, 1.0), (2, 0.18)), 0.001))
    san = gio(min(dai, 0.09), lambda t: 1800 - 9000 * t if t < 0.15 else 400, lambda t: math.exp(-55 * t), 0.9, hat)
    return doi(tron(k, doi(san), 0, on))


def bup(dai, f1, f2, tat=30):
    return doi(am(dai, lambda t: f1 + (f2 - f1) * min(1.0, t / (dai * 0.7)), tat, ((1, 1.0), (2, 0.2)), 0.002))


def tach(dai=0.06, f=2600, hat=5, tram=0.35):
    a = gio(dai, lambda t: f, lambda t: math.exp(-190 * t), 2.4, hat)
    return doi(tron(doi(a), am(dai, f / 9, 90, ((1, 1.0),), 0.0005), 0, tram))


def nhieu_so(dai, hat):
    """Nhiễu kỹ thuật số: các mẩu âm vuông, hạt vỡ xếp ngẫu nhiên."""
    r = random.Random(hat)
    ra, t = im(dai), 0.0
    while t < dai - 0.08:
        d = r.uniform(0.015, 0.11)
        f = r.choice([110, 220, 330, 660, 880, 1320, 2200])
        kieu = r.random()
        if kieu < 0.55:
            m = [(1 if math.sin(TAU * f * i / SR) > 0 else -1) * 0.5 * bien(i / SR, d, 0.001, 0.004) for i in range(int(d * SR))]
        else:
            buoc, m, v = r.randint(8, 40), [], 0.0
            for i in range(int(d * SR)):
                if i % buoc == 0:
                    v = r.uniform(-0.7, 0.7)
                m.append(v * bien(i / SR, d, 0.001, 0.004))
        tron(ra, m, t, r.uniform(0.35, 1.0) * (1 - 0.5 * t / dai))
        t += d + (r.uniform(0.0, 0.05) if r.random() < 0.7 else r.uniform(0.08, 0.28))
    return ra


def cang(dai, f1, f2, on=0.5, hat=9):
    """Căng dần: âm và gió cùng leo lên rồi dừng gọn."""
    leo = am(dai, lambda t: f1 * (f2 / f1) ** ((t / dai) ** 1.6), 0.0, ((1, 0.7), (1.006, 0.6), (2, 0.25)), 0.02, 0.05)
    leo = [v * (0.08 + 0.92 * (i / len(leo)) ** 2) for i, v in enumerate(leo)]
    g = gio(dai, lambda t: 500 * 14 ** (t / dai), lambda t: (t / dai) ** 2.2, 1.1, hat)
    return doi(tron(doi(leo), doi(g), 0, on))


def lap_lanh(dai, so, hat, thap=2100, cao=5200):
    r = random.Random(hat)
    ra = im(dai)
    for k in range(so):
        x = k / max(1, so - 1)
        tron(ra, chuong(min(0.5, dai - x * dai * 0.62), thap + (cao - thap) * x * r.uniform(0.85, 1.15), 11), x * dai * 0.6, 0.45 + 0.5 * r.random())
    return ra


def go_phim(dai, moc, hat):
    ra, r = im(dai), random.Random(hat)
    for t in moc:
        tron(ra, tach(0.05, r.uniform(1700, 3100), r.randint(1, 999), 0.6), t, r.uniform(0.6, 1.0))
        tron(ra, tach(0.03, 3600, r.randint(1, 999), 0.1), t + 0.07, 0.3)
    return ra


def dao(ds):
    return ds[::-1]


def ghep(dai, *lop):
    n = im(dai)
    for ds, luc, to in lop:
        tron(n, ds, luc, to)
    return n


def tat_ca():
    """tên tệp -> (tiếng, độ to đỉnh)"""
    N = {"c5": 523.25, "e5": 659.25, "g5": 783.99, "a5": 880.0, "c6": 1046.5, "e6": 1318.5, "g6": 1568.0}
    return {
        "whoosh": (vut(0.53, 420, 2600, 0.5, 1.3, 1), .8), "whoosh-fast": (vut(0.35, 600, 4200, 0.42, 1.2, 2), .8),
        "whoosh-soft": (vut(0.5, 300, 1300, 0.5, 1.0, 3), .55), "whoosh-short": (vut(0.57, 500, 3000, 0.3, 1.5, 4), .75),
        "whoosh-2": (vut(0.57, 3200, 480, 0.4, 1.4, 5), .75),
        "whoosh-cinematic": (ghep(5.54, (vut(3.2, 120, 1500, 0.8, 1.1, 6), 0, .8), (dap(2.6, 95, 38, 1.7, .2), 2.56, 1), (vut(2.9, 1500, 160, 0.05, 1, 7), 2.6, .35)), .85),
        "swoosh-rev": (dao(vut(0.45, 2800, 380, 0.22, 1.3, 8)), .75),
        "transition": (ghep(0.64, (vut(0.5, 350, 3400, 0.6, 1.3, 9), 0, 1), (dap(0.3, 150, 55, 13), 0.32, .55)), .8),
        "transition-soft": (vut(0.6, 260, 1700, 0.55, 0.9, 10), .5),
        "transition-punch": (ghep(0.5, (vut(0.24, 700, 4600, 0.8, 1.2, 11), 0, .8), (dap(0.32, 190, 48, 11, .5), 0.18, 1)), .85),
        "impact": (dap(0.45, 170, 52, 10, .4), .7), "impact-hard": (dap(0.35, 240, 58, 12, .7), .9), "impact-soft": (dap(0.28, 120, 60, 15, .1), .6),
        "impact-bass-1": (dap(2.12, 110, 41, 2.3, .3), .9), "impact-bass-2": (ghep(2.59, (dap(2.5, 90, 34, 1.8, .2), 0.06, 1), (vut(1.4, 900, 140, 0.05, 1, 12), 0.06, .3)), .9),
        "boom": (dap(0.5, 130, 40, 7, .25), .7), "sub-drop": (doi(am(0.6, lambda t: 34 + 120 * math.exp(-5.5 * t), 2.4, ((1, 1.0), (2, .12)), .01)), .5),
        "pop": (bup(0.1, 380, 950, 32), .5), "pop-soft": (bup(0.09, 300, 620, 38), .5),
        "pop-2": (ghep(0.72, (bup(0.1, 420, 1000), 0, 1), (bup(0.1, 560, 1300), 0.13, .8), (bup(0.09, 720, 1500), 0.25, .5)), .7),
        "click": (tach(0.06, 2700, 13), .7), "click-soft": (ghep(0.37, (tach(0.05, 1700, 14, .5), 0, 1)), .4),
        "click-2": (ghep(0.37, (tach(0.05, 2500, 15), 0, 1), (tach(0.05, 3300, 16, .2), 0.09, .6)), .65), "tick": (tach(0.07, 4200, 17, .15), .55),
        "key-press": (go_phim(0.4, [0.0], 18), .6), "typing": (go_phim(1.5, [0, .13, .24, .41, .52, .66, .83, .93, 1.08, 1.2, 1.33], 19), .6),
        "ding": (chuong(0.6, N["e6"], 6), .65), "bell": (chuong(0.76, N["a5"], 4.5), .65), "bell-bright": (chuong(0.7, N["g6"], 5), .6),
        "chime": (ghep(2.5, *[(chuong(1.9, N[x], 2.4), k * .16, .8) for k, x in enumerate(["c5", "e5", "g5", "c6"])]), .65),
        "ping": (doi(am(1.32, N["c6"], 3.6, ((1, 1), (3, .08)), .002)), .6),
        "notification": (ghep(2.46, (chuong(1.2, N["g5"], 3.4), 0, .9), (chuong(2.1, N["c6"], 2.4), .2, 1)), .6),
        "sparkle": (lap_lanh(0.4, 6, 20), .5), "sparkle-2": (lap_lanh(1.8, 16, 21, 1700, 5600), .5),
        "riser": (cang(0.8, 180, 900, .5, 22), .5), "noise-riser": (doi(gio(0.8, lambda t: 350 * 18 ** (t / .8), lambda t: (t / .8) ** 1.8, 1.0, 23)), .65), "riser-2": (cang(10.03, 70, 620, .6, 24), .75),
        "error": (ghep(1.62, *[(doi(am(.42, f, 5, ((1, 1), (3, .33), (5, .2)), .004)), l, 1) for f, l in ((196, 0), (147, .36))]), .55),
        "glitch-1": (nhieu_so(2.64, 25), .5), "glitch-2": (nhieu_so(3.5, 26), .5), "glitch-3": (nhieu_so(3.1, 27), .5),
    }


def main():
    noi = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[1] / "dashboard" / "tisa-video" / "sfx"
    ff = shutil.which("ffmpeg") or "/opt/homebrew/bin/ffmpeg"
    noi.mkdir(parents=True, exist_ok=True)
    ds = tat_ca()
    m = json.loads((noi / "manifest.json").read_text(encoding="utf-8"))
    assert {x["ten"][:-4] for x in m["ds"]} == set(ds), "danh sách tiếng lệch với manifest.json"
    with tempfile.TemporaryDirectory() as tam:
        for ten, (x, to) in ds.items():
            x = doi(x)
            w = Path(tam) / (ten + ".wav")
            with wave.open(str(w), "wb") as f:
                f.setnchannels(1)
                f.setsampwidth(2)
                f.setframerate(SR)
                f.writeframes(array("h", [int(max(-1, min(1, v * to)) * 32000) for v in x]).tobytes())
            subprocess.run([ff, "-v", "error", "-y", "-i", str(w), "-c:a", "libmp3lame", "-b:a", "128k", "-map_metadata", "-1", str(noi / (ten + ".mp3"))], check=True)
    for x in m["ds"]:
        x["dai"] = round(len(ds[x["ten"][:-4]][0]) / SR, 2)
    (noi / "manifest.json").write_text(json.dumps(m, ensure_ascii=False), encoding="utf-8")
    print("Đã tạo %d tiếng vào %s" % (len(ds), noi))


if __name__ == "__main__":
    main()
