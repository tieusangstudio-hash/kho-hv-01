#!/usr/bin/env python3
"""Tìm việc dễ thắng từ số liệu Search Console: từ khóa gần lên trang đầu, trang hiện nhiều mà ít bấm, hai trang giành nhau một từ.
  python co_hoi_gsc.py <tệp .zip/.csv xuất từ Search Console, hoặc .json {"rows":[{"keys":[truy vấn, trang],...}]}> --ra co-hoi.md [--ten "tên thương hiệu"]
Hai trang giành nhau chỉ thấy được khi tệp có cả truy vấn lẫn trang (lấy qua kết nối Search Console, dimensions query,page)."""
import argparse
import csv
import io
import json
import sys
import zipfile
from collections import defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from chung import gon, khong_dau  # noqa: E402

COT = {"bam": ("clicks", "so lan nhap", "luot nhap", "so luot nhap", "luot bam"), "hien": ("impressions", "so lan hien thi", "luot hien thi", "so luot hien thi"),
       "ctr": ("ctr",), "vt": ("position", "vi tri", "vi tri trung binh", "average position"),
       "tk": ("top queries", "query", "queries", "truy van", "cum tu tim kiem hang dau", "cac cum tu tim kiem hang dau", "truy van hang dau", "cac truy van hang dau"),
       "tr": ("top pages", "page", "pages", "trang", "trang hang dau", "cac trang hang dau")}


def so(x, nguyen=False):
    x = str(x or "0").strip().replace("%", "").replace("\u00a0", "").replace(" ", "")
    if nguyen:
        return int("".join(c for c in x if c.isdigit()) or 0)
    return float(x.replace(",", ".") or 0)


def tu_csv(t):
    r = list(csv.reader(io.StringIO(t.lstrip("\ufeff"))))
    if len(r) < 2:
        return []
    ten = [khong_dau(x) for x in r[0]]
    vt = {k: next((i for i, x in enumerate(ten) if x in v), None) for k, v in COT.items()}
    if vt["hien"] is None or vt["vt"] is None:
        return []
    if vt["tk"] is None and vt["tr"] is None:
        dau = r[1][0] if r[1] else ""
        vt["tr" if dau.startswith("http") else "tk"] = 0
        if ten[0] in ("date", "ngay", "country", "quoc gia", "device", "thiet bi", "search appearance", "giao dien tim kiem"):
            return []
    ra = []
    for h in r[1:]:
        if len(h) < len(ten):
            continue
        ra.append({"tk": gon(h[vt["tk"]]) if vt["tk"] is not None else "", "tr": h[vt["tr"]] if vt["tr"] is not None else "",
                   "bam": so(h[vt["bam"]], True) if vt["bam"] is not None else 0, "hien": so(h[vt["hien"]], True), "vt": so(h[vt["vt"]])})
    return ra


def doc(p):
    if p.suffix.lower() == ".zip":
        with zipfile.ZipFile(p) as z:
            return [x for n in z.namelist() if n.lower().endswith(".csv") for x in tu_csv(z.read(n).decode("utf-8", "replace"))]
    t = p.read_text(encoding="utf-8-sig", errors="replace")
    if p.suffix.lower() != ".json":
        return tu_csv(t)
    ra = []
    d = json.loads(t)
    for r in d.get("rows", []) if isinstance(d, dict) else d:
        k = r.get("keys", [])
        ra.append({"tk": next((i for i in k if not i.startswith("http")), ""), "tr": next((i for i in k if i.startswith("http")), ""),
                   "bam": int(r.get("clicks", 0)), "hien": int(r.get("impressions", 0)), "vt": float(r.get("position", 0))})
    return ra


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("tep")
    ap.add_argument("--ra", required=True)
    ap.add_argument("--ten", default="", help="tên thương hiệu, để tách từ khóa có tên mình ra")
    ap.add_argument("--hien", type=int, default=20, help="số lần hiển thị tối thiểu")
    a = ap.parse_args()
    ds = doc(Path(a.tep).expanduser())
    if not ds:
        raise SystemExit("Không đọc được số liệu. Cần tệp xuất ở Search Console > Hiệu suất > Xuất > CSV.")
    ten = [khong_dau(x) for x in a.ten.split(",") if x.strip()]
    la_ten = lambda x: any(t in khong_dau(x["tk"]) for t in ten)  # noqa: E731
    du = [x for x in ds if x["hien"] >= a.hien and not (x["tk"] and la_ten(x))]
    # CTR so với chính web này ở vị trí gần nhau, không dùng bảng trung bình ngành
    nhom = defaultdict(lambda: [0, 0])
    for x in ds:
        if 0 < x["vt"] <= 10 and not (x["tk"] and la_ten(x)):
            nhom[round(x["vt"])][0] += x["bam"]
            nhom[round(x["vt"])][1] += x["hien"]

    def ctr_nen(v):
        b, h = nhom.get(round(v), [0, 0])
        return b / h if h >= 100 else None
    gan = sorted((x for x in du if x["tk"] and 4 <= x["vt"] <= 20), key=lambda x: -x["hien"] / x["vt"])
    it = [x for x in du if 0 < x["vt"] <= 10 and x["hien"] >= max(50, a.hien) and ctr_nen(x["vt"]) and x["bam"] / x["hien"] < 0.5 * ctr_nen(x["vt"])]
    tk = defaultdict(list)
    for x in du:
        if x["tk"] and x["tr"]:
            tk[x["tk"]].append(x)
    tranh = {k: v for k, v in tk.items() if len(v) > 1 and sorted(v, key=lambda x: -x["hien"])[1]["hien"] >= 0.25 * max(x["hien"] for x in v)}
    noi = lambda x: x["tk"] + (f" → {x['tr']}" if x["tr"] else "") if x["tk"] else x["tr"]  # noqa: E731
    o = ["# Cơ hội từ Search Console", "", f"Đọc {len(ds)} dòng, giữ dòng có từ {a.hien} lần hiển thị{', đã tách từ khóa tên thương hiệu' if ten else ''}.",
         "", "## Gần lên trang đầu (vị trí 4 đến 20)", "Bổ sung phần còn thiếu trong trang, thêm link nội bộ từ trang mạnh. Đây là việc ra kết quả nhanh nhất."]
    o += [f"- {noi(x)}: vị trí {x['vt']:.1f}, hiện {x['hien']}, bấm {x['bam']}" for x in gan[:30]] or ["Chưa có."]
    o += ["", "## Hiện nhiều mà ít người bấm", "So với chính web này ở cùng vị trí. Xem lại tiêu đề, mô tả, và kết quả Google có phần trả lời sẵn không."]
    o += [f"- {noi(x)}: vị trí {x['vt']:.1f}, hiện {x['hien']}, tỉ lệ bấm {100 * x['bam'] / x['hien']:.1f}% (thường là {100 * ctr_nen(x['vt']):.1f}%)" for x in sorted(it, key=lambda x: -x["hien"])[:20]] or ["Chưa có, hoặc chưa đủ số liệu để so."]
    o += ["", "## Hai trang giành nhau một từ khóa", "Mở cả hai trang ra xem. Cùng ý thì gộp và chuyển hướng 301; khác ý thì sửa cho mỗi trang nói một chuyện."]
    o += [f"- {k}: " + "; ".join(f"{x['tr']} (vị trí {x['vt']:.1f}, hiện {x['hien']})" for x in sorted(v, key=lambda x: -x["hien"])[:4]) for k, v in sorted(tranh.items(), key=lambda i: -sum(x["hien"] for x in i[1]))[:15]] or ["Không thấy, hoặc tệp không có cả truy vấn lẫn trang."]
    p = Path(a.ra).expanduser()
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text("\n".join(o) + "\n", encoding="utf-8")
    print("\n".join(o))


if __name__ == "__main__":
    main()
