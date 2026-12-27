#!/usr/bin/env python3
"""Sổ backlink: ghi, chống làm trùng, tự kiểm link còn sống. Công cụ này KHÔNG tự đăng link ở đâu cả.
  python so_backlink.py <so.csv> them --noi "LinkedIn" --trang https://... --den https://web-minh/... --loai ho-so [--tra-phi] [--ghi-chu ...]
  python so_backlink.py <so.csv> sua --id 3 --trang-thai da-dat [--trang https://link-that]
  python so_backlink.py <so.csv> kiem [--id 3]
  python so_backlink.py <so.csv> xem"""
import argparse
import csv
import os
import sys
import time
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from chung import Trang, chu, chuan, khong_dau, mien, tai  # noqa: E402

COT = ["id", "noi", "trang", "den", "loai", "tra_phi", "trang_thai", "ket_qua_kiem", "rel", "chu_neo", "ngay_ghi", "ngay_kiem", "ghi_chu"]
LOAI = ["ho-so", "mang-xa-hoi", "video", "danh-ba", "doi-tac", "bai-viet", "bao-chi", "nhac-ten", "tai-nguyen", "khac"]
TT = ["ke-hoach", "cho-chu", "cho-duyet-ben-kia", "da-dat", "mat-link", "khong-lam"]


def doc(p):
    if not p.exists():
        return []
    with open(p, newline="", encoding="utf-8-sig") as f:
        return [{k: r.get(k) or "" for k in COT} for r in csv.DictReader(f)]


def ghi(p, ds):
    p.parent.mkdir(parents=True, exist_ok=True)
    t = p.with_suffix(".tam")
    with open(t, "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, COT)
        w.writeheader()
        w.writerows(ds)
    os.replace(t, p)


def kiem_mot(r):
    """Trả (kết quả, rel, chữ neo). Trang chặn máy thì nói chưa kiểm được, không vội kết luận mất link."""
    k = tai(r["trang"])
    if k["ma"] in (404, 410):
        return "trang đã mất", "", ""
    if k["ma"] != 200:
        return f"chưa kiểm được (mã {k['ma'] or k['loi']}), mở bằng trình duyệt xem", "", ""
    t = Trang(chu(k), k["cuoi"])
    dich = chuan(r["den"])
    cung = [x for x in t.dia_chi() if mien(x[0]) == mien(dich)]
    if not cung:
        return ("chưa kiểm được: trang dựng bằng JavaScript, mở bằng trình duyệt xem" if t.so_chu < 80 and t.so_script >= 2 else "không thấy link"), "", ""
    x = next((i for i in cung if i[0].rstrip("/") == dich.rstrip("/")), cung[0])
    rel = " ".join(i for i in x[2] if i in ("nofollow", "sponsored", "ugc")) or "thường"
    kq = "còn link" if x[0].rstrip("/") == dich.rstrip("/") else f"còn link nhưng trỏ tới {x[0]}"
    if "noindex" in t.robots() or "noindex" in k["dau"].get("x-robots-tag", "").lower():
        kq += ", trang đó cấm Google đọc"
    if r["tra_phi"] and rel not in ("sponsored", "nofollow") and not {"sponsored", "nofollow"} & set(rel.split()):
        kq += ", SAI LUẬT: chỗ trả tiền phải gắn sponsored hoặc nofollow"
    return kq, rel, x[1][:80]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("so")
    s = ap.add_subparsers(dest="lenh", required=True)
    t = s.add_parser("them")
    t.add_argument("--noi", required=True)
    t.add_argument("--den", required=True)
    t.add_argument("--trang", default="")
    t.add_argument("--loai", choices=LOAI, required=True)
    t.add_argument("--trang-thai", choices=TT, default="ke-hoach")
    t.add_argument("--tra-phi", action="store_true")
    t.add_argument("--ghi-chu", default="")
    u = s.add_parser("sua")
    u.add_argument("--id", required=True)
    u.add_argument("--trang-thai", choices=TT)
    u.add_argument("--trang")
    u.add_argument("--ghi-chu")
    k = s.add_parser("kiem")
    k.add_argument("--id")
    s.add_parser("xem")
    a = ap.parse_args()
    p = Path(a.so).expanduser()
    ds, nay = doc(p), time.strftime("%Y-%m-%d")
    if a.lenh == "them":
        trung = [r for r in ds if (khong_dau(r["noi"]) == khong_dau(a.noi) or (a.trang and r["trang"] and chuan(r["trang"]) == chuan(a.trang))) and mien(r["den"]) == mien(a.den)]
        if trung:
            raise SystemExit(f"Đã có trong sổ: số {trung[0]['id']}, {trung[0]['noi']}, trạng thái {trung[0]['trang_thai']}. Sửa dòng đó, không thêm mới.")
        i = str(max([int(r["id"]) for r in ds if r["id"].isdigit()] or [0]) + 1)
        ds.append({**dict.fromkeys(COT, ""), "id": i, "noi": a.noi, "trang": a.trang, "den": a.den, "loai": a.loai, "tra_phi": "có" if a.tra_phi else "", "trang_thai": a.trang_thai, "ngay_ghi": nay, "ghi_chu": a.ghi_chu})
        ghi(p, ds)
        print(f"Đã ghi số {i}: {a.noi} → {a.den}")
    elif a.lenh == "sua":
        r = next((r for r in ds if r["id"] == a.id), None)
        if not r:
            raise SystemExit("Không có số này trong sổ.")
        for c, v in (("trang_thai", a.trang_thai), ("trang", a.trang), ("ghi_chu", a.ghi_chu)):
            if v is not None:
                r[c] = v
        ghi(p, ds)
        print(f"Đã sửa số {a.id}: {r['noi']}, {r['trang_thai']}")
    elif a.lenh == "kiem":
        can = [r for r in ds if r["trang"].startswith("http") and (r["id"] == a.id if a.id else r["trang_thai"] in ("da-dat", "mat-link", "cho-duyet-ben-kia"))]
        with ThreadPoolExecutor(6) as ex:
            for r, (kq, rel, neo) in zip(can, ex.map(kiem_mot, can)):
                r.update(ket_qua_kiem=kq, ngay_kiem=nay)
                if kq.startswith("còn link"):
                    r.update(trang_thai="da-dat", rel=rel, chu_neo=neo)
                elif kq in ("trang đã mất", "không thấy link") and r["trang_thai"] == "da-dat":
                    r["trang_thai"] = "mat-link"
                print(f"- {r['id']}. {r['noi']}: {kq}" + (f" (rel: {rel}, chữ: {neo or 'ảnh'})" if rel else ""))
        ghi(p, ds)
        neo = Counter(khong_dau(r["chu_neo"]) for r in ds if r["trang_thai"] == "da-dat" and r["chu_neo"])
        if neo and sum(neo.values()) >= 8 and neo.most_common(1)[0][1] / sum(neo.values()) > 0.5:
            print(f"Để ý: chữ neo “{neo.most_common(1)[0][0]}” chiếm quá nửa. Là tên thương hiệu thì ổn; là từ khóa bán hàng thì nên để người ta tự đặt chữ.")
        if not can:
            print("Chưa có link nào đã đặt để kiểm.")
    else:
        for r in ds:
            print(f"{r['id']}. {r['noi']} [{r['loai']}] {r['trang_thai']} → {r['den']} {r['trang']} {r['ket_qua_kiem']}")
        print("Tổng: " + (", ".join(f"{k} {v}" for k, v in Counter(r["trang_thai"] for r in ds).items()) or "sổ trống"))


if __name__ == "__main__":
    main()
