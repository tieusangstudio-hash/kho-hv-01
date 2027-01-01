#!/usr/bin/env python3
"""Đưa bài .md lên web WordPress. Mặc định là BẢN NHÁP.
  python dang_wordpress.py noi https://ten-mien.vn --ten <tên đăng nhập WordPress>     (hiện hộp để chủ tự dán Mật khẩu ứng dụng, chat không thấy)
  python dang_wordpress.py kiem https://ten-mien.vn
  python dang_wordpress.py dang https://ten-mien.vn bai.md [--id 12] [--chuyen-muc "Kiến thức"] [--dang-luon | --hen 2027-01-05T08:00:00]
  python dang_wordpress.py go https://ten-mien.vn       (xóa mật khẩu đã lưu trên máy này)
Mật khẩu ứng dụng tạo ở WordPress > Người dùng > Hồ sơ > Mật khẩu ứng dụng, thu hồi lúc nào cũng được."""
import argparse
import base64
import getpass
import html
import json
import mimetypes
import os
import re
import subprocess
import sys
from datetime import datetime
from pathlib import Path
from urllib.parse import quote, urlsplit

sys.path.insert(0, str(Path(__file__).resolve().parent))
from chung import gon, tai  # noqa: E402
from soat_bai import soat, tach  # noqa: E402

KHO = Path(os.environ.get("TISA_SEO_KHO") or Path.home() / ".tisa" / "seo") / "wordpress.json"


def kho():
    try:
        return json.loads(KHO.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


def ghi_kho(d):
    KHO.parent.mkdir(parents=True, exist_ok=True)
    os.chmod(KHO.parent, 0o700)
    t = KHO.with_suffix(".tam")
    with open(os.open(t, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600), "w", encoding="utf-8") as f:
        json.dump(d, f)
    os.replace(t, KHO)


def nha(u):
    p = urlsplit(u if "://" in u else "https://" + u)
    if p.scheme != "https" and p.hostname not in ("localhost", "127.0.0.1"):
        raise SystemExit("Web phải dùng https thì mới gửi mật khẩu an toàn được.")
    return f"{p.scheme}://{p.netloc}{p.path.rstrip('/')}"


def hoi_mat_khau(web):
    cau = f"Dán Mật khẩu ứng dụng WordPress của {urlsplit(web).netloc}"
    if sys.platform == "darwin":
        r = subprocess.run(["osascript", "-e", "on run argv", "-e", 'text returned of (display dialog (item 1 of argv) default answer "" with hidden answer with title "TISA Agent" buttons {"Hủy", "Lưu"} default button "Lưu")', "-e", "end run", cau],
                           capture_output=True, text=True)
        return r.stdout.strip()
    if os.name == "nt":
        lenh = f"$c=Get-Credential -UserName 'WordPress' -Message '{cau.replace(chr(39), '')}'; if($c){{$c.GetNetworkCredential().Password}}"
        return subprocess.run(["powershell", "-NoProfile", "-Command", lenh], capture_output=True, text=True).stdout.strip()
    return getpass.getpass(cau + ": ").strip()


def goi(web, duong, body=None, dau=None, method=None, tk=None):
    tk = tk or kho().get(web)
    if not tk:
        raise SystemExit("Chưa nối web này. Chạy lệnh noi trước.")
    h = {"Authorization": "Basic " + base64.b64encode(f"{tk['ten']}:{tk['ma']}".encode()).decode(), "Accept": "application/json", **(dau or {})}
    if isinstance(body, dict):
        body, h["Content-Type"] = json.dumps(body).encode(), "application/json"
    k = tai(f"{web}/wp-json/wp/v2/{duong}", cho=40, dau=h, body=body, method=method, chuyen=0)   # chuyen=0: không mang mật khẩu sang địa chỉ khác
    try:
        d = json.loads(k["raw"].decode("utf-8", "replace") or "null")
    except ValueError:
        d = None
    if k["ma"] not in (200, 201) or d is None:
        ly_do = {401: "sai tên hoặc mật khẩu ứng dụng", 403: "tài khoản không đủ quyền, hoặc tường lửa chặn", 404: "web chưa bật REST API, hoặc không phải WordPress"}.get(k["ma"])
        if k["chuoi"]:
            ly_do = f"web chuyển sang {k['chuoi'][0][2]}, hãy dùng đúng địa chỉ đó"
        raise SystemExit(f"WordPress không nhận (mã {k['ma']}): {ly_do or (d or {}).get('message') or k['loi'] or 'không rõ'}")
    return d


def muc(d, dau):
    """Một dòng danh sách, bỏ dấu đầu dòng."""
    return "<li>" + chu_html(re.sub(dau, "", d)) + "</li>"


CHAM, SO = r"^\s*[-*]\s+", r"^\s*\d+[.)]\s+"


def chu_html(s):
    s = html.escape(s, quote=False)
    an = lambda u: html.escape(html.unescape(u)) if re.match(r"(?i)(https?://|/|#|mailto:|tel:)", html.unescape(u)) else "#"  # noqa: E731
    s = re.sub(r"!\[([^\]]*)\]\(([^)\s]+)\)", lambda m: f'<img src="{an(m[2])}" alt="{html.escape(html.unescape(m[1]))}" loading="lazy">', s)
    s = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", lambda m: f'<a href="{an(m[2])}">{m[1]}</a>', s)
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"(?<!\*)\*([^*\n]+)\*(?!\*)", r"<em>\1</em>", s)
    return re.sub(r"`([^`]+)`", r"<code>\1</code>", s)


def md_html(t):
    ra = []
    for k in re.split(r"\n\s*\n", t.strip()):
        dong = [d.rstrip() for d in k.split("\n") if d.strip()]
        while dong and (m := re.match(r"(#{1,6})\s+(.+)", dong[0])):
            c = max(2, len(m[1]))
            ra.append(f"<h{c}>{chu_html(m[2])}</h{c}>")
            dong.pop(0)
        if not dong:
            continue
        if len(dong) > 1 and all("|" in d for d in dong[:2]) and re.fullmatch(r"[\s|:-]+", dong[1]):
            o = [[chu_html(x.strip()) for x in d.strip().strip("|").split("|")] for d in dong if not re.fullmatch(r"[\s|:-]+", d)]
            ra.append("<table><thead><tr>" + "".join(f"<th>{x}</th>" for x in o[0]) + "</tr></thead><tbody>" + "".join("<tr>" + "".join(f"<td>{x}</td>" for x in r) + "</tr>" for r in o[1:]) + "</tbody></table>")
        elif all(re.match(r"\s*[-*]\s+", d) for d in dong):
            ra.append("<ul>" + "".join(muc(d, CHAM) for d in dong) + "</ul>")
        elif all(re.match(r"\s*\d+[.)]\s+", d) for d in dong):
            ra.append("<ol>" + "".join(muc(d, SO) for d in dong) + "</ol>")
        elif all(d.startswith(">") for d in dong):
            ra.append(f"<blockquote><p>{chu_html(' '.join(d[1:].strip() for d in dong))}</p></blockquote>")
        else:
            dau = [d for d in dong if not re.match(r"\s*[-*]\s+", d)]
            sau = [d for d in dong if re.match(r"\s*[-*]\s+", d)]
            if sau and dong == dau + sau:      # một câu dẫn rồi tới danh sách, không có dòng trống ở giữa
                ra.append(f"<p>{chu_html(' '.join(dau))}</p><ul>" + "".join(muc(d, CHAM) for d in sau) + "</ul>")
            else:
                ra.append(f"<p>{chu_html(' '.join(dong))}</p>")
    return "\n".join(ra)


def dang(a, web):
    p = Path(a.bai).expanduser().resolve()
    t = p.read_text(encoding="utf-8")
    dau, than = tach(t)
    k = soat(t, nha=urlsplit(web).netloc)
    if (a.dang_luon or a.hen) and k["loi"]:
        raise SystemExit("Chưa đăng, bài còn lỗi:\n- " + "\n- ".join(k["loi"]))
    bai = {"title": dau.get("tieu_de") or p.stem, "content": md_html(than), "excerpt": dau.get("mo_ta", ""), "slug": dau.get("slug", "")}
    if a.hen:
        if datetime.fromisoformat(a.hen) <= datetime.now():
            raise SystemExit("Giờ hẹn phải ở tương lai (theo giờ của web).")
        bai.update(status="future", date=a.hen)
    elif a.dang_luon:
        bai["status"] = "publish"
    elif not a.id:
        bai["status"] = "draft"      # sửa bài cũ mà không dặn gì thì giữ nguyên trạng thái bài đó
    if not a.id and dau.get("slug"):
        cu = goi(web, f"posts?slug={quote(dau['slug'])}&status=publish,draft,future,pending")
        if cu:
            raise SystemExit(f"Đường dẫn này đã có bài số {cu[0]['id']} ({cu[0]['status']}). Sửa bài đó bằng --id {cu[0]['id']}, không tạo bài mới.")
    if a.chuyen_muc:
        ds = goi(web, f"categories?per_page=100&search={quote(a.chuyen_muc)}")
        x = next((c for c in ds if gon(html.unescape(c["name"])).lower() == gon(a.chuyen_muc).lower()), None)
        if not x:
            raise SystemExit(f"Web chưa có chuyên mục “{a.chuyen_muc}”. Tạo trong WordPress rồi chạy lại.")
        bai["categories"] = [x["id"]]
    anh = dau.get("anh", "")
    if anh and not anh.startswith("http") and not a.id:
        f = (p.parent / anh).resolve()
        kieu = mimetypes.guess_type(f.name)[0] or ""
        if not f.is_file() or not kieu.startswith("image/"):
            raise SystemExit(f"Không thấy ảnh bìa {f}")
        ten_anh = re.sub(r"[^A-Za-z0-9._-]", "-", f.name)
        m = goi(web, "media", f.read_bytes(), {"Content-Type": kieu, "Content-Disposition": 'attachment; filename="' + ten_anh + '"'}, "POST")
        if dau.get("anh_alt"):
            goi(web, f"media/{m['id']}", {"alt_text": dau["anh_alt"]}, method="POST")
        bai["featured_media"] = m["id"]
    d = goi(web, f"posts/{a.id}" if a.id else "posts", bai, method="POST")
    ten = {"draft": "BẢN NHÁP, khách chưa thấy", "publish": "ĐÃ ĐĂNG", "future": f"HẸN GIỜ {d.get('date')}"}.get(d["status"], d["status"])
    print(f"{ten}. Bài số {d['id']}: {d['link']}\nĐiểm soát bài {k['diem']}/100. Sửa trong WordPress: {web}/wp-admin/post.php?post={d['id']}&action=edit")
    if k["loi"]:
        print("Còn phải sửa trước khi đăng:\n- " + "\n- ".join(k["loi"]))
    print("Tiêu đề và mô tả cho Google nằm trong ô của plugin SEO (Yoast, Rank Math): xem lại hai ô đó, WordPress gốc không có chỗ nhận.")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    s = ap.add_subparsers(dest="lenh", required=True)
    for x in ("noi", "kiem", "dang", "go"):
        q = s.add_parser(x)
        q.add_argument("web")
        if x == "noi":
            q.add_argument("--ten", required=True)
        if x == "dang":
            q.add_argument("bai")
            q.add_argument("--id")
            q.add_argument("--chuyen-muc")
            g = q.add_mutually_exclusive_group()
            g.add_argument("--dang-luon", action="store_true")
            g.add_argument("--hen")
    a = ap.parse_args()
    web = nha(a.web)
    if a.lenh == "go":
        d = kho()
        d.pop(web, None)
        ghi_kho(d)
        print("Đã xóa mật khẩu trên máy này. Muốn chắc thì thu hồi luôn trong WordPress > Hồ sơ.")
    elif a.lenh == "noi":
        ma = hoi_mat_khau(web)
        if not ma:
            raise SystemExit("Chưa nhập gì, chưa lưu.")
        tk = {"ten": a.ten, "ma": ma}
        toi = goi(web, "users/me?context=edit", tk=tk)
        ghi_kho({**kho(), web: tk})
        print(f"Đã nối {web}, tài khoản {toi.get('name')}, vai trò {', '.join(toi.get('roles', [])) or 'không rõ'}.")
    elif a.lenh == "kiem":
        toi = goi(web, "users/me?context=edit")
        print(f"Nối tốt: {toi.get('name')}, vai trò {', '.join(toi.get('roles', []))}, {'được' if toi.get('capabilities', {}).get('publish_posts') else 'KHÔNG được'} đăng bài.")
    else:
        dang(a, web)


if __name__ == "__main__":
    main()
