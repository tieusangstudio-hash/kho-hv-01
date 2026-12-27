#!/usr/bin/env python3
"""Tìm và gom từ khóa.
  python tu_khoa.py tim "khóa học ai" "học marketing" --ra tu-khoa.csv [--sau] [--toi-da-goi 60]
      Lấy gợi ý thật của Google tại Việt Nam, ghi ý định tìm kiếm và nhóm tạm. KHÔNG có số lượt tìm: Google không cho ở đây.
  python tu_khoa.py gom serp.json --ra cum-tu-khoa.md
      Gom từ khóa theo kết quả tìm kiếm trùng nhau. serp.json: {"serps":[{"keyword":"...","urls":["https://...", ...]}]}, urls là kết quả thường theo thứ tự."""
import argparse
import csv
import json
import re
import sys
import time
from collections import Counter
from itertools import combinations
from pathlib import Path
from urllib.parse import quote, urlsplit

sys.path.insert(0, str(Path(__file__).resolve().parent))
from chung import chuan, gon, khong_dau, tai  # noqa: E402

DUOI = ["", " là gì", " giá", " ở đâu", " tốt nhất", " miễn phí", " cho người mới"]
DAU = ["cách ", "nên ", "so sánh "]
DUOI_SAU = [" tại tphcm", " hà nội", " online", " review", " có tốt không", " bao nhiêu tiền", " như thế nào", " cần gì", " uy tín"]
TINH = ("tphcm|tp hcm|ho chi minh|sai gon|ha noi|hai phong|da nang|can tho|hue|an giang|bac ninh|ca mau|cao bang|dak lak|dien bien|dong nai|dong thap|gia lai|ha tinh|hung yen|khanh hoa|nha trang|"
        "lai chau|lam dong|da lat|lang son|lao cai|nghe an|vinh|ninh binh|phu tho|quang ngai|quang ninh|quang tri|son la|tay ninh|thai nguyen|thanh hoa|tuyen quang|vinh long|binh duong|vung tau|bien hoa")
Y = [("mua", r"\b(gia|bao nhieu tien|chi phi|mua|dang ky|dat lich|bao gia|khuyen mai|tuyen sinh|hoc phi)\b"),
     ("gần đây", r"\b(o dau|gan day|quan \d+|dia chi|" + TINH + r")\b"),
     ("so sánh", r"\b(tot nhat|top|so sanh|review|danh gia|nen|uy tin|co tot khong|hay|khac gi)\b"),
     ("tìm hiểu", r"\b(la gi|cach|huong dan|tai sao|vi sao|nhu the nao|mien phi|cho nguoi moi|can gi|lam sao|tu hoc|kinh nghiem)\b"),
     ("đang chọn", r"\b(khoa hoc|lop hoc|dao tao|trung tam|dich vu|cua hang|phan mem|cong ty|thue|dat)\b")]


def y_dinh(t):
    k = khong_dau(t)
    return next((ten for ten, bt in Y if re.search(bt, k)), "chưa rõ")


def mot_kieu(s):
    """khoá và khóa là một: đưa dấu về cùng một chỗ để không đếm hai lần."""
    for a, b in zip("oà oá oả oã oạ oè oé oẻ oẽ oẹ uỳ uý uỷ uỹ uỵ".split(), "òa óa ỏa õa ọa òe óe ỏe õe ọe ùy úy ủy ũy ụy".split()):
        s = re.sub(r"(?<!q)" + a + r"\b", b, s)
    return s


def goi_y(t):
    k = tai(f"https://suggestqueries.google.com/complete/search?client=firefox&hl=vi&gl=vn&ie=utf-8&oe=utf-8&q={quote(t)}", cho=10)
    if k["ma"] != 200:
        return None
    try:
        return [mot_kieu(gon(x).lower()) for x in json.loads(k["raw"].decode("utf-8", "replace"))[1]]
    except (ValueError, IndexError):
        return None


def tim(a):
    thay, tu, hong = Counter(), {}, 0
    # Hỏi đủ mọi hạt giống trước, rồi mới xoay vòng từng đuôi: hạt cuối cũng có phần
    mau = [lambda g, x=x: g + x for x in DUOI] + [lambda g, x=x: x + g for x in DAU]
    if a.sau:
        mau += [lambda g, x=x: g + x for x in DUOI_SAU] + [lambda g, c=c: f"{g} {c}" for c in "abcdghklmnpstvx"]
    goi = list(dict.fromkeys(m(gon(g)) for m in mau for g in a.goc))
    if len(goi) > a.toi_da_goi:
        print(f"Cần {len(goi)} lượt hỏi, lần này chạy {a.toi_da_goi}: mỗi hạt giống khoảng {a.toi_da_goi // len(a.goc)}/{len(mau)} kiểu hỏi. Muốn sâu hơn thì chia ít hạt giống mỗi lần, hoặc tăng --toi-da-goi.")
        if a.toi_da_goi < len(a.goc):
            print("CHƯA HỎI TỚI: " + ", ".join(a.goc[a.toi_da_goi:]))
    for q in goi[:a.toi_da_goi]:
        ds = goi_y(q)
        if ds is None:
            hong += 1
            if hong >= 3:
                print("Google từ chối 3 lần, dừng để không bị chặn. Chạy lại sau.")
                break
            time.sleep(5)
            continue
        for x in ds:
            thay[x] += 1
            tu.setdefault(x, q)
        time.sleep(0.4)
    if not thay:
        raise SystemExit("Không lấy được gợi ý nào.")
    bo_tu = [(g, set(khong_dau(g).split())) for g in a.goc]
    hang = []
    for x, n in thay.most_common():
        w = set(khong_dau(x).split())
        gan = max(bo_tu, key=lambda b: (len(w & b[1]) / len(b[1]), len(b[1])))
        hang.append([x, y_dinh(x), gan[0] if w & gan[1] else "khác", n, tu[x], "", "", ""])
    hang.sort(key=lambda h: (h[2], h[1], -h[3]))
    p = Path(a.ra).expanduser()
    p.parent.mkdir(parents=True, exist_ok=True)
    with open(p, "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f)
        w.writerow(["tu_khoa", "y_dinh", "gan_hat_giong", "so_lan_duoc_goi_y", "hoi_tu", "luot_tim_thang", "trang_dich", "uu_tien"])
        w.writerows(hang)
    print(f"{len(hang)} từ khóa, lưu {p}\nÝ định: " + ", ".join(f"{k} {v}" for k, v in Counter(h[1] for h in hang).most_common()))
    print("so_lan_duoc_goi_y là số lần Google gợi ý, KHÔNG phải lượt tìm. Cột luot_tim_thang chỉ điền khi có số thật từ Search Console hoặc Keyword Planner.")
    for h in hang[:25]:
        print(f"- {h[0]} [{h[1]}] gần “{h[2]}”")


def gom(a):
    d = json.loads(Path(a.tep).read_text(encoding="utf-8"))["serps"]
    s, thieu = {}, []
    for x in d:
        u = []
        for i in x.get("urls") or []:
            try:
                p = urlsplit(chuan(i))
            except ValueError:
                continue
            k = re.sub(r"^www\.", "", p.netloc) + (p.path.rstrip("/") or "/")
            if p.netloc and k not in u:
                u.append(k)
        if len(u) >= 5:
            s[gon(x["keyword"])] = u[:10]
        else:
            thieu.append(gon(x["keyword"]))
    cap = {}
    for x, y in combinations(s, 2):
        cap[x, y] = 10 * len(set(s[x]) & set(s[y])) / max(len(s[x]), len(s[y]))

    def dc(x, y):
        return cap.get((x, y), cap.get((y, x), 0))
    # Cùng một bài chỉ khi MỌI cặp trong bài đều trùng từ 7/10: không nối dây chuyền
    bai = []
    for x in s:
        b = next((b for b in bai if all(dc(x, y) >= 7 for y in b)), None)
        b.append(x) if b else bai.append([x])
    o = ["# Cụm từ khóa theo kết quả Google trùng nhau", "", "Trùng từ 7/10: cùng một bài. 4 đến 6: cùng chủ đề, bài riêng. 2 đến 3: dẫn link qua lại.", ""]
    for i, b in enumerate(bai, 1):
        gan = [(max(dc(x, y) for x in b for y in c), j) for j, c in enumerate(bai, 1) if j != i]
        o.append(f"## Bài {i}: {b[0]}\n- Từ khóa: {'; '.join(b)}")
        o.append(f"- Cùng chủ đề với: {', '.join(f'Bài {j} ({v:.0f}/10)' for v, j in sorted(gan, reverse=True) if v >= 4) or 'chưa có'}")
        o.append(f"- Nên dẫn link: {', '.join(f'Bài {j}' for v, j in sorted(gan, reverse=True) if 2 <= v < 4) or 'chưa có'}\n")
    if thieu:
        o.append("Chưa đủ 5 kết quả để so, cần lấy lại: " + "; ".join(thieu))
    p = Path(a.ra).expanduser()
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text("\n".join(o) + "\n", encoding="utf-8")
    print("\n".join(o))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    s = ap.add_subparsers(dest="lenh", required=True)
    t = s.add_parser("tim")
    t.add_argument("goc", nargs="+")
    t.add_argument("--ra", required=True)
    t.add_argument("--sau", action="store_true")
    t.add_argument("--toi-da-goi", type=int, default=60)
    g = s.add_parser("gom")
    g.add_argument("tep")
    g.add_argument("--ra", required=True)
    a = ap.parse_args()
    tim(a) if a.lenh == "tim" else gom(a)


if __name__ == "__main__":
    main()
