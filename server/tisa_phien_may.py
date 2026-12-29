"""tisa_phien_may.py - Đăng nhập một lần, dùng được ở mọi máy của mình (V5.23, chủ báo 29/12/2026: "nâng cấp không cần đăng nhập lại").

Trước đây mỗi máy giữ sổ đăng nhập riêng. Khi nâng cấp hay đổi vai, link riêng chuyển sang máy kia, máy đó chưa từng thấy trình duyệt này nên
đòi mật khẩu lại. Giờ mỗi máy gửi cho các máy cùng nhóm danh sách thiết bị đang đăng nhập của nó, máy nào nhận link cũng biết sẵn.

An toàn:
  - Chỉ gửi dấu băm của phiên. Có danh sách này trong tay cũng không đăng nhập được, phải có cookie nằm trong trình duyệt của chủ.
  - Gói đi qua Trạm đã mã hóa bằng khóa bộ não, Trạm không đọc được.
  - Máy nhận chỉ nhận khi đang dùng ĐÚNG tài khoản, mật khẩu, bảo mật 2 lớp như máy gửi. Khác một thứ là bỏ qua, đăng nhập như thường.
  - Đăng xuất ở một máy thì các máy khác bỏ thiết bị đó ở vòng đồng bộ kế tiếp. Danh sách đăng xuất luôn được nghe, kể cả khi mật khẩu khác nhau.
  - Phiên bỏ tick "Giữ đăng nhập" (máy người khác) và phiên nội bộ của chương trình không gửi đi.
"""
import json
import re
import threading
import urllib.parse

import tisa_nhieu_may as nm

TIEN_TO = nm.TIEN_TO_CAU_HINH + "phien-dang-nhap/"
KHO = nm.NM / "phien-may-khac"
_khoa_gui = threading.Lock()
_gui = {"bam": None}


def _tep(may_id: str):
    return KHO / (re.sub(r"[^\w-]", "", str(may_id or ""))[:60] + ".json")


def nhan(khoa: bytes, r: dict, goc: dict) -> None:
    """Một dòng của Trạm thuộc sổ đăng nhập: cất bản của máy kia, gop() áp sau."""
    remote = r["duong_dan"]
    may = remote[len(TIEN_TO):].removesuffix(".json")
    if may == nm.cau_hinh().get("may_id") or not _tep(may).stem:
        return
    if r.get("xoa"):
        _tep(may).unlink(missing_ok=True)
        goc.pop(remote, None)
        return
    if goc.get(remote) == r["bam"]:
        return
    so = json.loads(nm.giai_ma(khoa, nm._tai_noi_dung(r["bam"]), b"tep"))
    if isinstance(so, dict):
        nm._ghi(_tep(may), so)
    goc[remote] = r["bam"]


def gop() -> int:
    """Nhận các thiết bị đã đăng nhập ở máy khác, bỏ những thiết bị đã đăng xuất ở đó. Gọi lại bao nhiêu lần cũng được."""
    if not nm.dang_bat() or not KHO.is_dir():
        return 0
    import config
    cac_so = [d for d in (nm._doc(p, {}) for p in sorted(KHO.glob("*.json"))) if isinstance(d, dict)]
    het = {k: t for d in cac_so for k, t in (d.get("het") or {}).items()}       # một máy báo đã đăng xuất là mọi máy nghe
    return sum(config.merge_device_sessions({**d, "het": het}) for d in cac_so)


def day() -> bool:
    """Gửi danh sách của máy này nếu có đổi. Không đổi thì không gọi mạng."""
    import config
    with _khoa_gui:
        khoa = nm._khoa_nao()
        noi = json.dumps(config.device_sessions(), sort_keys=True).encode()
        bam = nm.dau_tep(khoa, noi)
        if bam == _gui["bam"]:
            return False
        duong = TIEN_TO + str(nm.cau_hinh().get("may_id")) + ".json"
        goi, goc = nm.ma_hoa(khoa, noi, b"tep"), ""
        for lan in range(3):
            try:
                nm._goi("PUT", "/tep?" + urllib.parse.urlencode({"duong_dan": duong, "bam": bam, "goc": goc}), raw=goi, cho=30)
                break
            except nm.LoiTram as e:                 # chỉ máy này ghi tệp này: Trạm đang giữ bản cũ của chính nó thì ghi đè
                goc = (e.d or {}).get("bam_tram", "")
                if e.ma != 409 or lan == 2:
                    raise
                if goc == bam:
                    break
        _gui["bam"] = bam
        return True
