#!/usr/bin/env python3
"""Soát SEO cả web: robots, sơ đồ trang, mã trả về, chuyển hướng, tiêu đề, mô tả, H1, canonical, noindex, dữ liệu có cấu trúc,
ảnh, link hỏng, trang mồ côi, trang mỏng, trùng tiêu đề. Chỉ đọc, không sửa gì trên web.

  python soat_web.py https://ten-mien.vn --ra <thư mục> [--toi-da 100] [--giay 60] [--so-voi <soat-web.json lần trước>] [--link-ngoai]
Ra 3 tệp: soat-web.md (đọc), soat-web.json (máy so lần sau), cac-trang.csv. Đo tốc độ thật thì đặt PAGESPEED_API_KEY."""
import argparse
import csv
import json
import os
import re
import sys
import time
from collections import Counter, defaultdict, deque
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import quote, urlsplit

sys.path.insert(0, str(Path(__file__).resolve().parent))
from chung import Robots, Trang, chu, chuan, khong_dau, mien, sitemap, tai  # noqa: E402

NANG, VUA, NHE = "nặng", "vừa", "nhẹ"
TRU = {NANG: 12, VUA: 5, NHE: 2}
MO_TA = {
    "loi_trang": (NANG, "Trang lỗi 4xx/5xx mà web vẫn dẫn link tới", "Sửa link, hoặc chuyển hướng 301 về trang thay thế gần nhất"),
    "khong_mo_duoc": (VUA, "Trang không mở được lúc soát", "Thử lại; vẫn lỗi thì xem máy chủ, tường lửa"),
    "noindex_sitemap": (NANG, "Trang có trong sơ đồ nhưng lại cấm Google lập chỉ mục", "Bỏ noindex nếu muốn lên Google, hoặc bỏ trang khỏi sơ đồ"),
    "chan_robots": (NANG, "Trang có trong sơ đồ nhưng robots.txt chặn Google", "Thêm dòng Allow hoặc bỏ dòng Disallow tương ứng"),
    "canonical_khac": (VUA, "Trang tự khai bản gốc là trang khác", "Đúng ý thì bỏ khỏi sơ đồ; sai thì sửa canonical về chính nó"),
    "canonical_thieu": (NHE, "Thiếu canonical", "Thêm thẻ canonical trỏ về chính địa chỉ chuẩn"),
    "canonical_nhieu": (VUA, "Có hơn một canonical khác nhau", "Chỉ giữ một thẻ"),
    "tieu_de_thieu": (NANG, "Thiếu tiêu đề trang", "Viết tiêu đề 30 đến 60 ký tự, có từ khóa chính"),
    "tieu_de_dai": (NHE, "Tiêu đề quá dài (trên 65 ký tự), Google dễ cắt", "Rút gọn, đưa ý chính lên đầu"),
    "tieu_de_ngan": (NHE, "Tiêu đề quá ngắn (dưới 20 ký tự)", "Nói rõ trang này về gì, cho ai"),
    "tieu_de_trung": (VUA, "Nhiều trang trùng tiêu đề", "Mỗi trang một tiêu đề riêng; hai trang cùng ý thì gộp"),
    "lech_h1": (VUA, "Tiêu đề trang và tiêu đề lớn H1 nói hai chuyện khác nhau", "Mở trang xem: thường là chép nhầm tiêu đề của trang khác. Sửa cho cùng nói về nội dung thật"),
    "tieu_de_gan_giong": (VUA, "Hai trang có tiêu đề gần như nhau", "Xem hai trang có cùng ý không: cùng thì gộp, khác thì viết tiêu đề nói rõ chỗ khác"),
    "tieu_de_hoa": (NHE, "Tiêu đề viết toàn chữ hoa", "Viết thường cho dễ đọc, Google cũng hay tự sửa lại"),
    "mo_ta_cut": (NHE, "Mô tả bị cắt giữa câu (kết thúc bằng dấu ba chấm)", "Viết lại trọn câu, 120 đến 160 ký tự"),
    "mo_ta_thieu": (VUA, "Thiếu mô tả trang", "Viết 120 đến 160 ký tự, có lý do để bấm"),
    "mo_ta_trung": (NHE, "Nhiều trang trùng mô tả", "Viết mô tả riêng cho từng trang"),
    "h1_thieu": (VUA, "Không có tiêu đề lớn H1", "Thêm một H1 nói đúng nội dung trang"),
    "h1_nhieu": (NHE, "Có nhiều H1", "Nên giữ một H1 chính cho dễ đọc"),
    "mong": (VUA, "Nội dung mỏng (dưới 150 chữ)", "Trang muốn lên Google thì bổ sung nội dung thật có ích; trang phụ thì để vậy cũng được"),
    "can_js": (VUA, "Nội dung chỉ hiện khi chạy JavaScript", "Mở bằng trình duyệt để soát lại; nên dựng sẵn HTML ở máy chủ"),
    "anh_alt": (NHE, "Ảnh thiếu thuộc tính alt", "Tả ảnh bằng một câu ngắn; ảnh trang trí để alt rỗng"),
    "anh_khung": (NHE, "Ảnh không khai chiều rộng, cao trong HTML (có thể làm trang giật khi tải)", "Mở trình duyệt xem trước: CSS đã giữ chỗ thì không phải lỗi; chưa thì thêm width và height"),
    "ld_hong": (VUA, "Dữ liệu có cấu trúc bị hỏng, Google không đọc được", "Sửa lỗi JSON rồi thử ở Rich Results Test"),
    "viewport": (NANG, "Chưa khai báo hiển thị điện thoại", "Thêm meta viewport"),
    "lang": (NHE, "Chưa khai ngôn ngữ trang", 'Thêm lang="vi" vào thẻ html'),
    "og": (NHE, "Thiếu ảnh chia sẻ (og:image)", "Thêm ảnh 1200x630 để dán Facebook, Zalo đẹp"),
    "mo_coi": (VUA, "Trang mồ côi: có trong sơ đồ nhưng không trang nào dẫn tới", "Thêm link từ trang liên quan"),
    "sau": (NHE, "Phải bấm hơn 3 lần từ trang chủ mới tới", "Đưa link lên gần trang chủ hơn"),
    "chuyen_huong": (NHE, "Link trong web trỏ vào địa chỉ bị chuyển hướng", "Sửa link trỏ thẳng địa chỉ cuối"),
    "sitemap_chuyen": (VUA, "Sơ đồ chứa địa chỉ bị chuyển hướng hoặc lỗi", "Sơ đồ chỉ nên có địa chỉ cuối, mã 200"),
    "http": (NHE, "Link trong web còn dùng http", "Đổi sang https"),
    "ngoai_hong": (NHE, "Link ra ngoài bị hỏng", "Thay nguồn khác hoặc gỡ link"),
    "web_robots": (NHE, "Không có robots.txt", "Tạo tệp, ghi địa chỉ sơ đồ trang web"),
    "web_robots_loi": (NANG, "robots.txt trả lỗi máy chủ, Google có thể ngừng đọc web", "Sửa để trả mã 200 hoặc 404"),
    "web_sitemap": (VUA, "Không đọc được sơ đồ trang web", "Tạo sitemap.xml, khai trong robots.txt, gửi Search Console"),
    "web_https": (NANG, "Địa chỉ http không tự chuyển sang https", "Bật chuyển hướng 301 sang https"),
    "web_www": (VUA, "Bản có www và không www cùng chạy song song", "Chọn một bản, bản kia chuyển hướng 301"),
    "web_404": (VUA, "Địa chỉ không tồn tại vẫn trả mã 200", "Trả đúng mã 404 cho trang không có"),
    "web_chan_chu": (NANG, "Trang chủ cấm Google lập chỉ mục", "Bỏ noindex hoặc dòng chặn trong robots.txt"),
    "cham": (VUA, "Máy chủ trả trang chậm (trên 1,5 giây)", "Bật bộ nhớ đệm, CDN, giảm việc phía máy chủ"),
}


PHU = re.compile(r"(policy|chinh-sach|dieu-khoan|terms|privacy|bao-mat|refund|hoan-tien|contact|lien-he|login|dang-nhap|dang-ky|cart|gio-hang|checkout|thanh-toan)", re.I)
BOT_AI = ["OAI-SearchBot", "ChatGPT-User", "Claude-SearchBot", "PerplexityBot", "Bingbot", "GPTBot", "ClaudeBot", "Google-Extended", "CCBot"]
TU_RONG = set("va cho cua la o tu a z den trong voi cac nhung mot ban ve tai theo de nguoi khoa hoc the and of to for in".split())


def loi_chinh(s):
    """Phần nói về trang, bỏ tên thương hiệu ở cuối."""
    return re.split(r"\s[|–—]\s", s)[0].strip()


def y_chinh(s):
    return {w for w in re.findall(r"\w+", khong_dau(loi_chinh(s))) if w not in TU_RONG and len(w) > 1}


def soat(goc, toi_da, giay, link_ngoai, luong=6):
    bd = time.monotonic()
    loi = defaultdict(list)
    trang, mo = {}, {}
    k0 = tai(goc)
    if k0["ma"] != 200:
        raise SystemExit(f"Không mở được {goc}: mã {k0['ma']} {k0['loi']}. Web có thể chặn máy tự động, hãy soát bằng trình duyệt.")
    goc = chuan(k0["cuoi"])
    p = urlsplit(goc)
    nha, nen = mien(goc), f"{p.scheme}://{p.netloc}"
    # Phần toàn web
    r = tai(nen + "/robots.txt")
    la_chu = r["ma"] == 200 and "<html" not in chu(r)[:500].lower()
    rb = Robots(chu(r) if la_chu else "")
    if r["ma"] >= 500:
        loi["web_robots_loi"].append(nen + "/robots.txt")
    elif not la_chu:
        loi["web_robots"].append(nen + "/robots.txt")
    so_do, loi_sd = [], []
    for s in dict.fromkeys(rb.sitemap or [nen + "/sitemap.xml", nen + "/sitemap_index.xml"]):
        a, b = sitemap(s)
        so_do += a
        loi_sd += b
    so_do = list(dict.fromkeys(chuan(u) for u in so_do if mien(u) == nha))
    if not so_do:
        loi["web_sitemap"] += loi_sd or [nen + "/sitemap.xml"]
    if p.scheme == "https" and p.port is None:
        h = tai("http://" + p.netloc + "/")
        if h["ma"] and not h["cuoi"].startswith("https://"):
            loi["web_https"].append("http://" + p.netloc + "/")
        khac = p.netloc[4:] if p.netloc.startswith("www.") else "www." + p.netloc
        w = tai("https://" + khac + "/")
        if w["ma"] == 200 and urlsplit(w["cuoi"]).netloc != p.netloc:
            loi["web_www"].append("https://" + khac + "/")
    gia = tai(nen + "/tisa-seo-kiem-404-khong-co-that")
    if gia["ma"] == 200:
        loi["web_404"].append(gia["url"])
    # Đi từng trang, theo số lần bấm từ trang chủ
    sau, hang, vao = {goc: 0}, deque([goc]), defaultdict(set)
    cho_them = deque(u for u in so_do if u != goc)
    ngoai = defaultdict(set)
    ket_thuc = "đủ"

    def lay(u):
        t0 = time.monotonic()
        kq = tai(u)
        kq["giay"] = round(time.monotonic() - t0, 2)
        return u, kq
    with ThreadPoolExecutor(luong) as ex:
        while (hang or cho_them) and len(mo) < toi_da:
            if time.monotonic() - bd > giay:
                ket_thuc = "hết giờ"
                break
            lo = []
            while (hang or cho_them) and len(lo) < luong and len(mo) + len(lo) < toi_da:
                u = hang.popleft() if hang else cho_them.popleft()
                if u not in mo and u not in lo:
                    if not rb.cho(u):
                        mo[u] = {"chan": True}
                        if u in so_do:
                            loi["chan_robots"].append(u)
                        continue
                    lo.append(u)
            for u, kq in ex.map(lay, lo):
                mo[u] = kq
                cuoi = chuan(kq["cuoi"])
                if kq["chuoi"]:
                    if mien(cuoi) == nha and cuoi not in mo and cuoi not in lo:
                        sau.setdefault(cuoi, sau.get(u, 99))
                        hang.appendleft(cuoi)
                    continue
                if kq["ma"] != 200 or "html" not in kq["dau"].get("content-type", "html"):
                    continue
                t = Trang(chu(kq), kq["cuoi"])
                t.giay = kq["giay"]
                trang[u] = t
                for d, _, _, _ in t.dia_chi():
                    if mien(d) != nha:
                        ngoai[d].add(u)
                        continue
                    if d == u:
                        continue
                    vao[d].add(u)
                    if d.startswith("http://") and p.scheme == "https":
                        loi["http"].append(f"{u} → {d}")
                    if re.search(r"\.(jpe?g|png|webp|gif|svg|pdf|zip|mp4|mp3|docx?|xlsx?|css|js|xml|ico)$", urlsplit(d).path, re.I):
                        continue
                    if d not in sau or sau[d] > sau.get(u, 99) + 1:
                        moi = d not in sau
                        sau[d] = sau.get(u, 99) + 1
                        if moi and d not in mo:
                            hang.append(d)
    if (hang or cho_them) and ket_thuc == "đủ":
        ket_thuc = f"dừng ở {toi_da} trang"
    # Từng trang
    td, mt = defaultdict(list), defaultdict(list)
    for u, kq in mo.items():
        if kq.get("chan"):
            continue
        if kq["chuoi"]:
            if vao.get(u):
                loi["chuyen_huong"].append(f"{u} → {kq['cuoi']}")
            if u in so_do:
                loi["sitemap_chuyen"].append(u)
        elif kq["ma"] in (0, 403, 429, 503):
            loi["khong_mo_duoc"].append(f"{u} (mã {kq['ma']} {kq['loi']})")
        elif kq["ma"] >= 400:
            if vao.get(u):
                loi["loi_trang"].append(f"{u} (mã {kq['ma']}), từ {sorted(vao[u])[0]}")
            if u in so_do:
                loi["sitemap_chuyen"].append(u)
    for u, t in trang.items():
        x = mo[u]["dau"].get("x-robots-tag", "").lower()
        if "noindex" in t.robots() or "none" in t.robots().replace(" ", "").split(",") or "noindex" in x:
            t.noindex = True
            if u in so_do:
                loi["noindex_sitemap"].append(u)
            if u == goc:
                loi["web_chan_chu"].append(u)
            continue
        t.noindex = False
        c = {chuan(i) for i in t.canonical if i.startswith("http")}
        if not c:
            loi["canonical_thieu"].append(u)
        elif len(c) > 1:
            loi["canonical_nhieu"].append(u)
        elif c != {u}:
            loi["canonical_khac"].append(f"{u} → {next(iter(c))}")
            continue
        n = len(t.tieu_de)
        if not n:
            loi["tieu_de_thieu"].append(u)
        else:
            td[t.tieu_de.lower()].append(u)
            if loi_chinh(t.tieu_de).isupper() and len(loi_chinh(t.tieu_de).split()) >= 4:
                loi["tieu_de_hoa"].append(u)
            if n > 65:
                loi["tieu_de_dai"].append(f"{u} ({n} ký tự)")
            elif n < 20:
                loi["tieu_de_ngan"].append(f"{u} ({n} ký tự)")
        d = t.meta.get("description", "")
        if d:
            mt[d.lower()].append(u)
            if d.endswith(("…", "...")):
                loi["mo_ta_cut"].append(u)
        else:
            loi["mo_ta_thieu"].append(u)
        h1 = [x for x in t.h if x[0] == 1]
        if t.so_chu < 50 and t.so_script >= 2:
            loi["can_js"].append(u)
        else:
            if not h1:
                loi["h1_thieu"].append(u)
            elif len(h1) > 1:
                loi["h1_nhieu"].append(f"{u} ({len(h1)} cái)")
            a1, b1 = y_chinh(t.tieu_de), y_chinh(h1[0][1]) if h1 else set()
            if len(a1) >= 3 and len(b1) >= 3 and u != goc and "?" not in u and len(a1 & b1) / min(len(a1), len(b1)) < 0.2:
                loi["lech_h1"].append(f"{u} (tiêu đề: “{loi_chinh(t.tieu_de)[:60]}”, H1: “{h1[0][1][:60]}”)")
            if t.so_chu < 150 and not PHU.search(urlsplit(u).path):
                loi["mong"].append(f"{u} ({t.so_chu} chữ)")
        thieu = [i for i in t.anh if "alt" not in i and i.get("role") != "presentation"]
        if thieu:
            loi["anh_alt"].append(f"{u} ({len(thieu)}/{len(t.anh)} ảnh)")
        khung = [i for i in t.anh if not (i.get("width") and i.get("height")) and "aspect-ratio" not in i.get("style", "")]
        if len(khung) > 2:
            loi["anh_khung"].append(f"{u} ({len(khung)} ảnh)")
        t.loai, hong = t.loai_ld()
        if hong:
            loi["ld_hong"].append(u)
        if "viewport" not in t.meta:
            loi["viewport"].append(u)
        if not t.lang:
            loi["lang"].append(u)
        if not t.meta.get("og:image"):
            loi["og"].append(u)
        if t.giay > 1.5:
            loi["cham"].append(f"{u} ({t.giay} giây)")
        if ket_thuc == "đủ":
            if u in so_do and u != goc and not vao.get(u):
                loi["mo_coi"].append(u)
            elif 3 < sau.get(u, 0) < 90:
                loi["sau"].append(f"{u} ({sau[u]} lần bấm)")
    loi["tieu_de_trung"] = [f"“{k}”: {', '.join(v)}" for k, v in td.items() if len(v) > 1]
    tdc = [(u, y_chinh(t.tieu_de)) for u, t in trang.items() if not t.noindex and t.tieu_de and "?" not in u]
    for i, (u, x) in enumerate(tdc):
        for v, y in tdc[i + 1:]:
            if len(x) >= 3 and len(y) >= 3 and len(x & y) / len(x | y) >= 0.75 and trang[u].tieu_de.lower() != trang[v].tieu_de.lower():
                loi["tieu_de_gan_giong"].append(f"{u} và {v}")
    # Tiêu đề hợp với trang khác hơn trang mình: gần như chắc là chép nhầm
    h1c = {u: y_chinh(next((x[1] for x in t.h if x[0] == 1), "")) for u, t in trang.items() if "?" not in u and not t.noindex}
    da = " ".join(loi["lech_h1"])
    for u, x in tdc:
        cua = h1c.get(u, set())
        if u == goc or u in da or len(x) < 3 or len(cua) < 3 or len(x & cua) / min(len(x), len(cua)) >= 0.5:
            continue
        khac = max(((len(x & y) / len(y), v) for v, y in h1c.items() if v != u and len(y) >= 3), default=(0, ""))
        if khac[0] >= 0.8:
            loi["lech_h1"].append(f"{u} (tiêu đề “{loi_chinh(trang[u].tieu_de)[:60]}” lại hợp với trang {khac[1]})")
    loi["mo_ta_trung"] = [", ".join(v) for v in mt.values() if len(v) > 1]
    if link_ngoai:
        with ThreadPoolExecutor(8) as ex:
            ds = list(ngoai)[:60]
            for u, kq in zip(ds, ex.map(lambda u: tai(u, cho=8), ds)):
                if kq["ma"] in (404, 410):
                    loi["ngoai_hong"].append(f"{u} (mã {kq['ma']}), từ {sorted(ngoai[u])[0]}")
    return goc, trang, mo, so_do, {k: v for k, v in loi.items() if v}, ket_thuc, sau, vao, rb.chan_ca_web(BOT_AI)


def so_lan_truoc(cu, loi, da_xem):
    """Chỉ nói "đã hết" khi trang dính lỗi lần trước đã được xem lại lần này."""
    het, chua, moi = [], [], []
    for k, v in cu.get("loi", {}).items():
        if k not in MO_TA:
            continue
        nay = " ".join(loi.get(k, []))
        for x in v:
            dc = re.findall(r"https?://[^\s,;)]+", x)[:1] or [x]
            if k.startswith("web_"):
                (het if k not in loi else []).append((k, dc[0]))
            elif dc[0] in nay:
                continue
            else:
                (het if dc[0] in da_xem else chua).append((k, dc[0]))
    xua = {k: " ".join(v) for k, v in cu.get("loi", {}).items()}
    for k, v in loi.items():
        for x in v:
            dc = re.findall(r"https?://[^\s,;)]+", x)[:1] or [x]
            if dc[0] not in xua.get(k, ""):
                moi.append((k, dc[0]))
    ra = []
    for ten, ds in (("Đã hết", het), ("Mới có, hoặc lần trước chưa xem tới", moi), ("Chưa soát lại nên chưa biết", chua)):
        ra.append(f"- {ten}: " + ("; ".join(f"{MO_TA[k][1]} ({n})" for k, n in Counter(k for k, _ in ds).most_common()) or "không có"))
    return ra


def diem(loi, so_trang):
    """100 trừ theo mức nặng và tỉ lệ trang dính lỗi. Điểm chỉ để so web với chính nó, không phải điểm của Google."""
    d = 100.0
    for k, v in loi.items():
        toan_web = k.startswith("web_")
        d -= TRU[MO_TA[k][0]] * (1 if toan_web else 0.4 + 0.6 * min(1, len(v) / max(1, so_trang)))
    return max(0, round(d))


def toc_do(url):
    khoa = os.environ.get("PAGESPEED_API_KEY", "")
    if not khoa:
        return None
    k = tai(f"https://www.googleapis.com/pagespeedonline/v5/runPagespeed?strategy=mobile&category=performance&url={quote(url, safe='')}&key={khoa}", cho=70)
    try:
        d = json.loads(k["raw"])
        a = d["lighthouseResult"]["audits"]
        f = d.get("loadingExperience", {}).get("metrics", {})
        return {"điểm": round(d["lighthouseResult"]["categories"]["performance"]["score"] * 100),
                "LCP (đo thử)": a["largest-contentful-paint"]["displayValue"], "CLS (đo thử)": a["cumulative-layout-shift"]["displayValue"],
                "người dùng thật": {m: f[m]["category"] for m in f} or "chưa đủ dữ liệu"}
    except Exception:
        return {"lỗi": f"PageSpeed không trả kết quả (mã {k['ma']})"}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("url")
    ap.add_argument("--ra", required=True)
    ap.add_argument("--toi-da", type=int, default=100)
    ap.add_argument("--giay", type=int, default=60)
    ap.add_argument("--so-voi")
    ap.add_argument("--link-ngoai", action="store_true")
    a = ap.parse_args()
    url = a.url if "://" in a.url else "https://" + a.url
    cu = json.loads(Path(a.so_voi).read_text(encoding="utf-8")) if a.so_voi else None
    goc, trang, mo, so_do, loi, ket, sau, vao, bot = soat(url, a.toi_da, a.giay, a.link_ngoai)
    d = diem(loi, len(trang))
    ra = Path(a.ra).expanduser()
    ra.mkdir(parents=True, exist_ok=True)
    tt = {NANG: 0, VUA: 1, NHE: 2}
    xep = sorted(loi, key=lambda k: (tt[MO_TA[k][0]], -len(loi[k])))
    loai = Counter(x for t in trang.values() for x in set(getattr(t, "loai", [])))
    o = [f"# Soát SEO {mien(goc)}", "", f"Ngày {time.strftime('%d/%m/%Y %H:%M')}. Đã mở {len(mo)} địa chỉ, đọc {len(trang)} trang, sơ đồ có {len(so_do)} địa chỉ. Phạm vi: {ket}.",
         f"**Điểm nội bộ: {d}/100** (chỉ để so web với chính nó lần sau, không phải điểm của Google)."]
    if cu:
        o += ["", f"## So với lần trước ({cu['luc'][:10]}: {cu['diem']}/100, {cu['so_trang']} trang)"] + so_lan_truoc(cu, loi, set(mo))
        if cu["so_trang"] != len(trang) or cu["pham_vi"] != ket:
            o.append("Hai lần soát số trang khác nhau, đừng so điểm với nhau.")
    if ket != "đủ":
        o.append("Chưa đi hết web nên chưa kết luận trang mồ côi, độ sâu. Muốn đủ thì tăng --toi-da và --giay.")
    for m, ten in ((NANG, "Sửa ngay"), (VUA, "Nên sửa"), (NHE, "Sửa khi rảnh")):
        ds = [k for k in xep if MO_TA[k][0] == m]
        o += ["", f"## {ten}"] + ([] if ds else ["Không có."])
        for k in ds:
            o += [f"- **{MO_TA[k][1]}** ({len(loi[k])}). Cách sửa: {MO_TA[k][2]}."] + [f"  - {x}" for x in loi[k][:5]]
            if len(loi[k]) > 5:
                o.append(f"  - và {len(loi[k]) - 5} chỗ nữa, xem soat-web.json")
    o += ["", "## Dữ liệu có cấu trúc đang có", ", ".join(f"{k} ({v} trang)" for k, v in loai.most_common()) or "Không thấy trong HTML gốc. Web chèn bằng JavaScript thì phải mở trình duyệt mới kết luận được."]
    if bot:
        o += ["", "## Bot AI đang bị robots.txt chặn", ", ".join(bot) + ". Không phải lỗi: chặn GPTBot, ClaudeBot, CCBot, Google-Extended là chặn lấy dữ liệu huấn luyện, do chủ chọn. Chặn OAI-SearchBot, Claude-SearchBot, PerplexityBot, Bingbot thì các trợ lý AI khó tìm ra web."]
    td = toc_do(goc)
    o += ["", "## Tốc độ trang chủ trên điện thoại"] + ([f"- {k}: {v}" for k, v in td.items()] if td else ["Chưa đo: cần PAGESPEED_API_KEY, hoặc mở pagespeed.web.dev bằng trình duyệt."])
    (ra / "soat-web.md").write_text("\n".join(o) + "\n", encoding="utf-8")
    (ra / "soat-web.json").write_text(json.dumps({"web": goc, "luc": time.strftime("%Y-%m-%dT%H:%M:%S"), "diem": d, "pham_vi": ket, "so_trang": len(trang), "loi": loi}, ensure_ascii=False, indent=1), encoding="utf-8")
    with open(ra / "cac-trang.csv", "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f)
        w.writerow(["dia_chi", "tieu_de", "mo_ta", "h1", "so_chu", "lan_bam", "link_vao", "noindex", "giay"])
        for u, t in trang.items():
            w.writerow([u, t.tieu_de, t.meta.get("description", ""), " | ".join(x[1] for x in t.h if x[0] == 1), t.so_chu, sau.get(u, ""), len(vao.get(u, ())), "có" if t.noindex else "", t.giay])
    print("\n".join(o[:60]))
    print(f"\nĐã lưu ở {ra}")


if __name__ == "__main__":
    main()
