#!/usr/bin/env python3
"""Chấm một bài viết trước khi đăng.  python soat_bai.py bai.md --tu-khoa "khóa học ai" [--mien ten-mien.vn] [--bai-khac <thư mục bài>]
Bài .md mở đầu bằng khối --- gồm: tieu_de, mo_ta, slug, tu_khoa, tac_gia, anh, anh_alt. Có LỖI thì không được đăng."""
import argparse
import json
import re
import sys
from pathlib import Path
from urllib.parse import urlsplit

sys.path.insert(0, str(Path(__file__).resolve().parent))
from chung import dem_chu, gon, khong_dau, mien  # noqa: E402

SAO_RONG = ["trong thời đại công nghệ", "trong kỷ nguyên", "trong thế giới ngày nay", "không thể phủ nhận", "hơn bao giờ hết", "đóng vai trò quan trọng", "chìa khóa thành công",
            "nâng tầm", "bứt phá", "giải pháp toàn diện", "hãy cùng khám phá", "hãy cùng tìm hiểu", "tóm lại", "như một minh chứng", "mở ra cánh cửa", "không chỉ là", "đột phá"]
QUA_LOI = r"\b(số 1|số một|tốt nhất việt nam|duy nhất|cam kết 100%|chắc chắn (?:lên|thành công|có)|hàng đầu việt nam|đảm bảo (?:lên )?top)\b"


KHOA = {"tieu de tren google": "tieu_de", "mo ta tren google": "mo_ta", "duong dan": "slug", "tu khoa chinh": "tu_khoa", "tac gia": "tac_gia", "nguoi viet": "tac_gia",
        "anh bia": "anh", "chu mo ta anh": "anh_alt"}


def tach(t):
    t = t.lstrip("\ufeff").replace("\r\n", "\n")
    m = re.match(r"---\n(.*?)\n---\n?", t, re.S)
    dau = {}
    if m:
        for d in m.group(1).split("\n"):
            if ":" in d and not d.startswith((" ", "-", "#")):
                k, v = d.split(":", 1)
                k = k.strip()
                dau[KHOA.get(khong_dau(k), k)] = gon(v).strip("\"'")
        t = t[m.end():]
    return dau, t


def soat(t, tu_khoa="", nha="", bai_khac=()):
    dau, than = tach(t)
    tk = khong_dau(tu_khoa or dau.get("tu_khoa", ""))
    loi, sua, dat = [], [], []

    def c(dung, ten, cach="", nang=False):
        (dat if dung else loi if nang else sua).append(ten if dung or not cach else f"{ten}. {cach}")
    td, mt, slug = dau.get("tieu_de", ""), dau.get("mo_ta", ""), dau.get("slug", "")
    tran = re.sub(r"```.*?```", "", than, flags=re.S)
    chu_tron = gon(re.sub(r"!?\[([^\]]*)\]\([^)]*\)", r"\1", re.sub(r"[#>*_`|]", " ", tran)))
    n = dem_chu(chu_tron)
    h = [(len(a), gon(b)) for a, b in re.findall(r"^(#{1,6})\s+(.+)$", tran, re.M)]
    link = [(a, b) for a, b in re.findall(r"(?<!!)\[([^\]]+)\]\(([^)\s]+)", tran)]
    anh = re.findall(r"!\[([^\]]*)\]\(([^)\s]+)", tran)
    trong = [x for x in link if x[1].startswith("/") or (nha and mien(x[1]) == mien("https://" + nha.split("://")[-1]))]
    ngoai = [x for x in link if x[1].startswith("http") and x not in trong]
    c(bool(tk), "Có từ khóa chính", "Thêm tu_khoa ở đầu bài", True)
    c(20 <= len(td) <= 65, f"Tiêu đề {len(td)} ký tự", "Nên 30 đến 60", not td)
    c(110 <= len(mt) <= 165, f"Mô tả {len(mt)} ký tự", "Nên 120 đến 160", not mt)
    c(bool(re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", slug)) and len(slug) <= 75, "Đường dẫn ngắn, không dấu", "Chỉ dùng a-z, 0-9, gạch nối", not slug)
    if tk:
        c(tk in khong_dau(td), "Từ khóa có trong tiêu đề", "Đưa vào tự nhiên, càng gần đầu càng tốt")
        c(tk in khong_dau(" ".join(chu_tron.split()[:120])), "Từ khóa có trong đoạn mở đầu", "Nhắc trong 100 chữ đầu")
        c(any(set(tk.split()) <= set(khong_dau(x[1]).split()) for x in h), "Có tiêu đề mục nói đúng từ khóa")
        lan = khong_dau(chu_tron).count(tk)
        c(lan * len(tk.split()) <= 0.03 * n or lan <= 4, f"Từ khóa nhắc {lan} lần", "Dày quá, đọc lên bị gượng: thay bằng cách nói khác")
    c(not any(x[0] == 1 for x in h), "Thân bài không lặp H1", "Web tự lấy tiêu đề làm H1; đổi # thành ##")
    c(sum(x[0] == 2 for x in h) >= 3, "Có từ 3 mục lớn trở lên")
    c(all(b[0] - a[0] <= 1 for a, b in zip(h, h[1:])), "Tiêu đề mục đúng thứ bậc", "Đừng nhảy từ ## sang ####")
    c(n >= 600, f"Bài dài {n} chữ", "Đủ ý thì ngắn cũng được, nhưng dưới 600 chữ hãy xem lại đã trả lời hết chưa", n < 250)
    c(len(trong) >= 2, f"{len(trong)} link nội bộ", "Nên có 2 đến 5 link tới trang liên quan")
    c(bool(ngoai), f"{len(ngoai)} link nguồn ngoài", "Dẫn nguồn gốc cho số liệu, định nghĩa")
    c(all(gon(x[0]) for x in anh), "Ảnh nào cũng có mô tả", "Điền phần trong ngoặc vuông của ảnh")
    c(bool(dau.get("anh")), "Có ảnh bìa")
    c(bool(dau.get("tac_gia")), "Có tên người viết", "Ghi người thật chịu trách nhiệm nội dung")
    c("can bo sung" not in khong_dau(than), "Không còn chỗ [CẦN BỔ SUNG]", "Hỏi chủ, điền số thật", True)
    khong_nguon = [gon(d)[:110] for d in tran.split("\n") if re.search(r"\d+([.,]\d+)?\s?%|\b(nghiên cứu|khảo sát|thống kê|theo báo cáo)\b", d, re.I) and "](" not in d]
    c(not khong_nguon, "Số liệu, nghiên cứu đều có nguồn", "Chưa có nguồn: " + " / ".join(khong_nguon[:3]) + ". Thêm link nguồn hoặc bỏ câu", True)
    q = re.findall(QUA_LOI, chu_tron + " " + td + " " + mt, re.I)
    c(not q, "Không nói quá", "Bỏ hoặc đưa bằng chứng: " + ", ".join(sorted(set(q))), True)
    sr = [x for x in SAO_RONG if x in chu_tron.lower()]
    c(len(sr) < 2, "Không có câu sáo", "Viết lại cho cụ thể: " + ", ".join(sr))
    cau = {gon(x).lower() for x in re.split(r"[.!?\n]", chu_tron) if dem_chu(x) >= 9}
    for p in bai_khac:
        d2, t2 = tach(Path(p).read_text(encoding="utf-8", errors="replace"))
        if slug and d2.get("slug") == slug:
            continue
        if tk and khong_dau(d2.get("tu_khoa", "")) == tk:
            c(False, f"Trùng từ khóa với bài {Path(p).name}", "Sửa bài cũ, đừng viết bài mới tranh với chính mình", True)
        k2 = khong_dau(t2)
        giong = [x for x in cau if khong_dau(x) in k2]
        if cau and len(giong) / len(cau) > 0.15:
            c(False, f"Giống {100 * len(giong) // len(cau)}% số câu của bài {Path(p).name}", "Viết lại phần trùng", True)
    d = max(0, min(100, round(100 * len(dat) / max(1, len(dat) + len(sua) + 2 * len(loi)))))
    return {"diem": d, "loi": loi, "nen_sua": sua, "dat": dat, "so_chu": n}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("bai")
    ap.add_argument("--tu-khoa", default="")
    ap.add_argument("--mien", default="")
    ap.add_argument("--bai-khac", help="thư mục chứa các bài .md khác, để tìm trùng")
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args()
    p = Path(a.bai).expanduser().resolve()
    khac = [x for x in sorted(Path(a.bai_khac).expanduser().glob("**/*.md")) if x.resolve() != p][:300] if a.bai_khac else []
    k = soat(p.read_text(encoding="utf-8"), a.tu_khoa, a.mien, khac)
    if a.json:
        print(json.dumps(k, ensure_ascii=False, indent=1))
    else:
        print(f"Điểm {k['diem']}/100, {k['so_chu']} chữ. " + ("CHƯA ĐƯỢC ĐĂNG, còn lỗi." if k["loi"] else "Được đăng."))
        for ten, ds in (("LỖI", k["loi"]), ("Nên sửa", k["nen_sua"]), ("Đạt", k["dat"])):
            if ds:
                print(f"\n{ten}:\n" + "\n".join("- " + x for x in ds))
        print("\nMáy chỉ soát được hình thức. Người vẫn phải đọc: có đúng không, có gì riêng mà bài khác không có, có giúp người đọc xong việc không.")
    sys.exit(1 if k["loi"] else 0)


if __name__ == "__main__":
    main()
