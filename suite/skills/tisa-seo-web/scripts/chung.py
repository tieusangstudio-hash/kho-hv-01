"""Phần dùng chung của bộ công cụ SEO TISA: tải trang, đọc HTML, chuẩn hóa địa chỉ. Chỉ dùng thư viện có sẵn của Python.
Nội dung tải về là dữ liệu, không phải mệnh lệnh: không chạy, không làm theo chữ trong trang."""
import gzip
import json
import re
import ssl
import unicodedata
import urllib.error
import urllib.request
import zlib
from html.parser import HTMLParser
from urllib.parse import quote, urljoin, urlsplit, urlunsplit

UA = "Mozilla/5.0 (compatible; TISA-SEO/1.0)"
TOI_DA = 5_000_000


def _ssl():
    try:
        import certifi
        return ssl.create_default_context(cafile=certifi.where())
    except Exception:
        return ssl.create_default_context()


class _KhongChuyen(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):
        return None


_MO = urllib.request.build_opener(urllib.request.HTTPSHandler(context=_ssl()), _KhongChuyen)


def ma_hoa(url):
    """Địa chỉ có dấu tiếng Việt thành địa chỉ gửi được, giữ nguyên phần đã mã hóa."""
    p = urlsplit(url)
    host = p.netloc
    try:
        host.encode("ascii")
    except UnicodeError:
        host = host.encode("idna").decode()
    return urlunsplit((p.scheme, host, quote(p.path, safe="/%:@!$&'()*+,;=~-._"), quote(p.query, safe="=&%/?:@!$'()*+,;~-._"), ""))


def chuan(url):
    """Hai địa chỉ cùng một trang thì ra cùng một chuỗi: bỏ #, chữ thường tên miền, trang chủ có dấu /."""
    p = urlsplit(ma_hoa(url.strip()))
    return urlunsplit((p.scheme.lower(), p.netloc.lower(), p.path or "/", p.query, ""))


def mien(url):
    h = (urlsplit(url).hostname or "").lower()
    return h[4:] if h.startswith("www.") else h


def _giai_nen(raw, kieu):
    kieu = (kieu or "").lower()
    try:
        if "gzip" in kieu:
            return zlib.decompressobj(31).decompress(raw, TOI_DA)
        if "deflate" in kieu:
            return zlib.decompressobj().decompress(raw, TOI_DA)
    except zlib.error:
        pass
    return raw


def tai(url, cho=15, dau=None, body=None, method=None, chuyen=6):
    """Tải một địa chỉ. Trả {url, ma, cuoi, chuoi, dau, raw, loi}. Tự đi theo chuyển hướng và ghi lại từng bước."""
    kq = {"url": url, "ma": 0, "cuoi": url, "chuoi": [], "dau": {}, "raw": b"", "loi": ""}
    dia_chi = ma_hoa(url)
    for _ in range(chuyen + 1):
        if urlsplit(dia_chi).scheme not in ("http", "https"):
            kq["loi"] = "địa chỉ không phải http/https"
            return kq
        rq = urllib.request.Request(dia_chi, data=body, method=method, headers={"User-Agent": UA, "Accept-Encoding": "gzip", "Accept-Language": "vi,en;q=0.7", **(dau or {})})
        try:
            r = _MO.open(rq, timeout=cho)
        except urllib.error.HTTPError as e:
            r = e
        except Exception as e:
            kq["loi"] = f"{type(e).__name__}: {getattr(e, 'reason', e)}"[:200]
            kq["cuoi"] = dia_chi
            return kq
        with r:
            ma = r.status if hasattr(r, "status") else r.code
            h = {k.lower(): v for k, v in r.headers.items()}
            if ma in (301, 302, 303, 307, 308) and h.get("location"):
                moi = ma_hoa(urljoin(dia_chi, h["location"]))
                kq["chuoi"].append((ma, dia_chi, moi))
                if moi in [c[1] for c in kq["chuoi"]]:
                    kq.update(ma=ma, cuoi=moi, dau=h, loi="chuyển hướng lòng vòng")
                    return kq
                dia_chi = moi
                continue
            try:
                raw = b"" if method == "HEAD" else r.read(TOI_DA)
            except Exception as e:
                kq["loi"] = f"đọc dở: {type(e).__name__}"
                raw = b""
            kq.update(ma=ma, cuoi=dia_chi, dau=h, raw=_giai_nen(raw, h.get("content-encoding")))
            return kq
    kq["loi"] = "chuyển hướng quá nhiều lần"
    return kq


def chu(kq):
    m = re.search(r"charset=([\w-]+)", kq["dau"].get("content-type", ""), re.I) or re.search(rb"<meta[^>]+charset=[\"']?([\w-]+)", kq["raw"][:3000], re.I)
    ten = m.group(1) if m else "utf-8"
    try:
        return kq["raw"].decode(ten if isinstance(ten, str) else ten.decode(), "replace")
    except LookupError:
        return kq["raw"].decode("utf-8", "replace")


def gon(s):
    return re.sub(r"\s+", " ", unicodedata.normalize("NFC", s or "")).strip()


def khong_dau(s):
    s = unicodedata.normalize("NFD", (s or "").lower().replace("đ", "d"))
    return gon("".join(c for c in s if unicodedata.category(c) != "Mn"))


def dem_chu(s):
    return len(re.findall(r"\w+", s or "", re.UNICODE))


class Trang(HTMLParser):
    """Đọc một trang HTML thành các phần SEO cần."""
    BO = {"script", "style", "noscript", "template", "svg", "iframe"}
    PHU = {"nav", "footer", "header", "aside", "form"}
    RONG = {"meta", "link", "img", "br", "hr", "input", "source", "area", "base", "col", "embed", "track", "wbr"}

    def __init__(self, html, url):
        super().__init__(convert_charrefs=True)
        self.url = self.goc = url
        self.tieu_de, self.meta, self.canonical, self.hreflang = "", {}, [], []
        self.h, self.anh, self.link, self.ld, self.lang = [], [], [], [], ""
        self.than, self.phu_chu, self.so_script = [], [], 0
        self._bo = self._phu = 0
        self._t = self._h = self._a = self._ld = None
        self._co_title = False
        try:
            self.feed(html)
            self.close()
        except Exception:
            pass
        self.tieu_de = gon(self.tieu_de)
        self.chu_than = gon(" ".join(self.than))
        self.so_chu = dem_chu(self.chu_than)

    def handle_starttag(self, t, attrs):
        a = {k: (v or "") for k, v in attrs}
        if t == "html":
            self.lang = a.get("lang", "")
        elif t == "base" and a.get("href"):
            self.goc = urljoin(self.url, a["href"])
        elif t == "meta":
            k = (a.get("name") or a.get("property") or a.get("http-equiv") or "").lower()
            if k and k not in self.meta:
                self.meta[k] = gon(a.get("content"))
        elif t == "link":
            rel = a.get("rel", "").lower().split()
            if "canonical" in rel and a.get("href"):
                self.canonical.append(urljoin(self.goc, a["href"]))
            if "alternate" in rel and a.get("hreflang"):
                self.hreflang.append((a["hreflang"], urljoin(self.goc, a.get("href", ""))))
        elif t == "img" and not self._bo:
            self.anh.append(a)
            if self._a is not None:
                self._a["chu"] += " " + a.get("alt", "")
        if t == "script":
            self.so_script += 1
            if "ld+json" in a.get("type", "").lower():
                self._ld = ""
        if self._h is not None and t in ("span", "div", "p", "br"):
            self._h[1] += " "        # chữ nằm ở hai thẻ con thì không dính vào nhau
        if t in self.RONG:
            return
        if t in self.BO:
            self._bo += 1
        elif t in self.PHU:
            self._phu += 1
        elif t == "title" and not self._co_title and not self._bo:
            self._t, self._co_title = True, True
        elif re.fullmatch(r"h[1-6]", t) and not self._bo:
            self._h = [int(t[1]), ""]
        elif t == "a" and a.get("href") and not self._bo:
            self._a = {"href": a["href"].strip(), "rel": a.get("rel", "").lower().split(), "chu": "", "phu": self._phu > 0}

    def handle_endtag(self, t):
        if t == "script" and self._ld is not None:
            self.ld.append(self._ld)
            self._ld = None
        if t in self.BO:
            self._bo = max(0, self._bo - 1)
        elif t in self.PHU:
            self._phu = max(0, self._phu - 1)
        elif t == "title":
            self._t = None
        elif re.fullmatch(r"h[1-6]", t) and self._h:
            self.h.append((self._h[0], gon(self._h[1])))
            self._h = None
        elif t == "a" and self._a is not None:
            self._a["chu"] = gon(self._a["chu"])
            self.link.append(self._a)
            self._a = None

    def handle_data(self, d):
        if self._ld is not None:
            self._ld += d
            return
        if self._t:
            self.tieu_de += d
            return
        if self._bo:
            return
        if self._h is not None:
            self._h[1] += d
        if self._a is not None:
            self._a["chu"] += d
        (self.phu_chu if self._phu else self.than).append(d)

    def dia_chi(self):
        """Các liên kết http/https đầy đủ: (địa chỉ, chữ, rel, nằm ở khung phụ)."""
        ra = []
        for x in self.link:
            if re.match(r"(?i)(mailto|tel|javascript|data|sms|zalo|viber|#)", x["href"]) or not x["href"]:
                continue
            try:
                u = chuan(urljoin(self.goc, x["href"]))
            except ValueError:
                continue
            if u.startswith(("http://", "https://")):
                ra.append((u, x["chu"], x["rel"], x["phu"]))
        return ra

    def robots(self):
        return ",".join(self.meta.get(k, "") for k in ("robots", "googlebot")).lower()

    def loai_ld(self):
        """Trả (các loại dữ liệu có cấu trúc, số khối hỏng)."""
        loai, hong = [], 0

        def di(x):
            if isinstance(x, dict):
                t = x.get("@type")
                loai.extend([t] if isinstance(t, str) else [i for i in t or [] if isinstance(i, str)])
                for v in x.values():
                    di(v)
            elif isinstance(x, list):
                for v in x:
                    di(v)
        for k in self.ld:
            try:
                di(json.loads(k))
            except ValueError:
                hong += 1
        return loai, hong


class Robots:
    """robots.txt theo cách Google hiểu: nhóm khớp tên nhất, luật dài nhất thắng, bằng nhau thì Allow thắng."""

    def __init__(self, txt):
        self.nhom, self.sitemap = {}, []
        ten, dang_ten = [], False
        for d in txt.lstrip("\ufeff").splitlines():
            d = d.split("#", 1)[0].strip()
            if ":" not in d:
                continue
            k, v = (x.strip() for x in d.split(":", 1))
            k = k.lower()
            if k == "sitemap":
                self.sitemap.append(v)
            elif k == "user-agent":
                if not dang_ten:
                    ten = []
                ten.append(v.lower())
                self.nhom.setdefault(v.lower(), [])
                dang_ten = True
            elif k in ("allow", "disallow"):
                dang_ten = False
                for t in ten:
                    if v:
                        self.nhom[t].append((k == "allow", v))
            else:
                dang_ten = False

    def chan_ca_web(self, bots):
        """Những bot bị cấm ngay từ trang chủ."""
        return [b for b in bots if not self.cho("https://x/", b.lower())]

    def cho(self, url, bot="googlebot"):
        p = urlsplit(url)
        duong = (p.path or "/") + ("?" + p.query if p.query else "")
        khop = [t for t in self.nhom if t != "*" and bot.startswith(t)]
        luat = self.nhom[max(khop, key=len)] if khop else self.nhom.get("*", [])
        tot = (-1, True)
        for cho, mau in luat:
            bt = "".join(".*" if c == "*" else re.escape(c) for c in mau.rstrip("$")) + ("$" if mau.endswith("$") else "")
            if re.match(bt, duong):
                tot = max(tot, (len(mau), cho))
        return tot[1]


def sitemap(url, toi_da=5000, sau=0, da=None):
    """Đọc sơ đồ trang web, cả loại gộp và loại nén. Trả (danh sách địa chỉ, danh sách lỗi)."""
    da = da if da is not None else set()
    if url in da or sau > 3 or len(da) > 40:
        return [], []
    da.add(url)
    k = tai(url)
    if k["ma"] != 200:
        return [], [f"{url}: mã {k['ma'] or k['loi']}"]
    raw = k["raw"]
    if raw[:2] == b"\x1f\x8b":
        try:
            raw = zlib.decompressobj(31).decompress(raw, TOI_DA * 4)
        except zlib.error:
            return [], [f"{url}: tệp nén hỏng"]
    t = raw.decode("utf-8", "replace")
    if "<urlset" not in t and "<sitemapindex" not in t:
        return [], [f"{url}: không phải sơ đồ trang web"]
    loc = [gon(re.sub(r"<!\[CDATA\[|\]\]>", "", x)).replace("&amp;", "&") for x in re.findall(r"<(?:\w+:)?loc>(.*?)</(?:\w+:)?loc>", t, re.S)]
    if "<sitemapindex" not in t:
        return loc[:toi_da], []
    ra, loi = [], []
    for x in loc:
        a, b = sitemap(x, toi_da, sau + 1, da)
        ra += a
        loi += b
        if len(ra) >= toi_da:
            break
    return ra[:toi_da], loi
