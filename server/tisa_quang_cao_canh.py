"""tisa_quang_cao_canh.py - CANH QUẢNG CÁO (V4.54): chủ đặt luật một lần, máy chấm luật bằng số thật, Đại Quảng Cáo làm theo.

Chủ yêu cầu 13/12/2026: hỏi mục tiêu quảng cáo bao nhiêu tiền một ngày, có muốn canh quảng cáo không: tự tắt khi vượt ngân sách
hoặc tiền trên một kết quả đắt hơn mức chấp nhận, tự nhân rộng nhóm hiệu quả (tăng ngân sách hoặc nhân bản) lên tới mức nào.

Chia hai phần cho chắc:
  - Ở ĐÂY: lưu luật (quang-cao/canh-luat.json), CHẤM luật trên số thật của tisa_quang_cao.tong_quan (không để AI tự tính nhẩm),
    trả danh sách việc cần làm có lý do và con số; ghi nhật ký việc đã làm để không tăng ngân sách hai lần trong 24 giờ và để
    sáng hôm sau bật lại đúng những chiến dịch đã tự tắt vì vượt ngân sách ngày.
  - Ở CỘNG SỰ: lịch tisa_schedule gọi Đại Quảng Cáo định kỳ; Đại gọi tisa_qc_canh op=kiem rồi làm từng việc bằng tisa_qc_bat_tat
    (API), công cụ ghi của MCP (Meta có nhân bản) hoặc Trình duyệt TISA, rồi gọi op=da_lam ghi lại. Vì vậy chạy được cả khi tài
    khoản chỉ nối MCP hay chỉ có trình duyệt.
Xét ở cấp chiến dịch (số liệu có đủ trạng thái, ngân sách ngày). Chỉ xét chiến dịch đang chạy.
"""
from __future__ import annotations

import datetime as _dt
import json
import re
import threading
import time

import tisa_quang_cao as Q

TEP_LUAT = Q.KHO / "canh-luat.json"
TEP_NK = Q.KHO / "canh-nhat-ky.json"
_khoa = threading.Lock()

MAC_DINH = {
    "bat": False,                    # chủ đã bật chế độ canh chưa
    "ngan_sach_ngay": 0,             # mục tiêu tổng tiền quảng cáo một ngày (mọi chiến dịch đang xét)
    "khi_vuot_ngan_sach": "tat_kem_nhat",   # tat_kem_nhat | tat_het | chi_bao
    "bien_do_ngan_sach_pt": 10,      # cho vượt bao nhiêu % rồi mới xử lý
    "cpa_toi_da": 0,                 # tiền tối đa cho một kết quả; 0 = lấy mục tiêu CPA ở trang Quảng Cáo
    "tat_khi_cpa_dat": True,
    "bien_do_cpa_pt": 20,            # CPA cao hơn mức tối đa bao nhiêu % thì tắt
    "so_ngay_xet": 3,                # cửa sổ ngày để xét CPA và hiệu quả
    "chi_toi_thieu_he_so": 2,        # phải chi ít nhất N lần CPA tối đa mới kết luận
    "nhan_rong": "khong",            # khong | tang_ngan_sach | nhan_ban_tam_dung | nhan_ban_bat
    "cpa_tot_pt": 80,                # CPA <= x% của mức tối đa thì coi là hiệu quả
    "ket_qua_toi_thieu": 5,
    "tang_moi_lan_pt": 20,           # tối đa 50
    "tran_ngan_sach_chien_dich": 0,  # ngân sách ngày tối đa cho một chiến dịch sau khi tăng; 0 = không đặt trần riêng
    "tran_tong_ngay": 0,             # tổng ngân sách ngày tối đa sau khi nhân rộng; 0 = bằng ngan_sach_ngay
    "nen": [],                       # bỏ trống = mọi nền tảng
    "phuong_thuc": "tu_lam",         # tu_lam (làm ngay rồi báo) | hoi_truoc (báo, chờ chủ đồng ý)
    "tan_suat_gio": 2,
    "cap_nhat": "",
}
CHON = {"khi_vuot_ngan_sach": ("tat_kem_nhat", "tat_het", "chi_bao"), "nhan_rong": ("khong", "tang_ngan_sach", "nhan_ban_tam_dung", "nhan_ban_bat"),
        "phuong_thuc": ("tu_lam", "hoi_truoc")}


def _doc(tep, mac):
    try:
        return json.loads(tep.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return mac


def doc_luat() -> dict:
    d = dict(MAC_DINH)
    d.update({k: v for k, v in (_doc(TEP_LUAT, {}) or {}).items() if k in MAC_DINH})
    return d


def luu_luat(moi: dict) -> dict:
    with _khoa:
        d = doc_luat()
        for k, v in (moi or {}).items():
            if k not in MAC_DINH or k == "cap_nhat" or v is None or v == "":
                continue
            mac = MAC_DINH[k]
            if k in CHON:
                v = str(v)
                if v not in CHON[k]:
                    raise ValueError("%s phải là một trong: %s" % (k, ", ".join(CHON[k])))
            elif isinstance(mac, bool):
                v = v if isinstance(v, bool) else str(v).lower() in ("1", "true", "co", "có", "bat", "bật")
            elif isinstance(mac, list):
                v = [x for x in (v if isinstance(v, list) else str(v).replace(",", " ").split()) if x in Q.NEN]
            else:
                try:
                    v = float(v)
                except (TypeError, ValueError):
                    raise ValueError("%s phải là số." % k)
                if v < 0:
                    raise ValueError("%s không được âm." % k)
            d[k] = v
        d["tang_moi_lan_pt"] = min(50.0, float(d["tang_moi_lan_pt"]))
        d["so_ngay_xet"] = int(min(14, max(1, d["so_ngay_xet"])))
        d["cap_nhat"] = time.strftime("%Y-%m-%d %H:%M")
        Q.KHO.mkdir(parents=True, exist_ok=True)
        TEP_LUAT.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
    return d


def _nk() -> list:
    v = _doc(TEP_NK, [])
    return v if isinstance(v, list) else []


def ghi_da_lam(cd_id: str, hanh_dong: str, ly_do: str = "", ten: str = "", ket_qua: str = "") -> dict:
    if not cd_id or hanh_dong not in ("tat", "bat_lai", "tang_ngan_sach", "nhan_ban", "bo_qua"):
        raise ValueError("Cần cd_id và hanh_dong (tat, bat_lai, tang_ngan_sach, nhan_ban, bo_qua).")
    with _khoa:
        nk = _nk()
        nk.append({"luc": int(time.time()), "ngay": _dt.date.today().isoformat(), "cd_id": str(cd_id), "ten": str(ten)[:160],
                   "hanh_dong": hanh_dong, "ly_do": str(ly_do)[:200], "ket_qua": str(ket_qua)[:200]})
        Q.KHO.mkdir(parents=True, exist_ok=True)
        TEP_NK.write_text(json.dumps(nk[-500:], ensure_ascii=False, indent=0), encoding="utf-8")
    return {"ok": True}


def _tien(x, tt) -> str:
    return ("{:,.0f}".format(x).replace(",", ".") + " đ") if tt == "VND" else ("%s %.2f" % (tt, x))


def _dang_chay(c) -> bool:
    import tisa_quang_cao_toi_uu as TU
    return TU._dang_chay(c)


# ---- (V6.41) Nền tảng nối qua tài khoản Claude hoặc MCP, không có API: cộng sự đọc số rồi nạp vào, máy chấm luật trên đúng số đó.
# Số cất từ nút "Lấy số thật qua MCP" là số CẢ KỲ đã lấy, không phải hôm nay: lấy nó chấm luật thì tưởng vượt ngân sách và tắt nhầm.
def _bo_so_cat(d: dict) -> dict:
    """Bỏ các dòng lấy từ số MCP đã cất khỏi tổng quan. Chỉ có số MCP thì coi như chưa có số."""
    d = dict(d or {})
    d["chien_dich"] = [c for c in d.get("chien_dich") or [] if not str(c.get("nguon") or "").startswith("mcp-")]
    if d.get("che_do") == "mcp":
        d.update(co_tai_khoan=False, tong={})
    elif d.get("so_mcp"):       # tổng đang trộn số cất: cộng lại từ các chiến dịch có số thật
        d["tong"] = Q._cong(d["chien_dich"])
    return d


def _so(v) -> float:
    if isinstance(v, bool) or v in (None, ""):
        raise ValueError
    if isinstance(v, str) and not re.fullmatch(r"\d+(\.\d{1,2})?", v.strip()):        # "300.000" kiểu Việt: float() đọc thành 300
        raise ValueError
    x = float(v)
    if not 0 <= x < 1e13:
        raise ValueError
    return x


def _dong_nap(r, nen: str, tk: str, ten_ds: str) -> dict:
    if not isinstance(r, dict):
        raise ValueError("so.%s: mỗi dòng là một chiến dịch {cd_id, ten, trang_thai, ngan_sach_ngay, chi_phi, ket_qua}." % ten_ds)
    ma = str(r.get("cd_id") or "").strip()
    if not ma or len(ma) > 60:
        raise ValueError("so.%s: thiếu cd_id (mã chiến dịch)." % ten_ds)
    c = {"nen": nen, "nguon": "nap-" + nen, "tk_ten": str(r.get("tai_khoan") or tk)[:120], "cd_id": ma, "cd": str(r.get("ten") or ma)[:160], "trang_thai": str(r.get("trang_thai") or "")[:40].upper()}
    for k, bat_buoc in (("chi_phi", True), ("ket_qua", True), ("ngan_sach_ngay", False), ("hien_thi", False), ("bam", False), ("doanh_thu", False)):
        try:
            c[k] = _so(r.get(k)) if bat_buoc or r.get(k) not in (None, "") else 0.0
        except (TypeError, ValueError):
            raise ValueError("so.%s, chiến dịch %s: %s phải là số thuần, ví dụ 1250000. Chưa có thì đọc lại, đừng đoán." % (ten_ds, ma, k))
    if not c["trang_thai"]:
        raise ValueError("so.%s, chiến dịch %s: thiếu trang_thai (effective_status)." % (ten_ds, ma))
    return Q._chi_so(c)


def _nap(goi) -> dict | None:
    """Số cộng sự vừa đọc qua MCP -> {nen, tien_te, hom_nay, ky, tuan}. Trống thì None, sai thì ValueError nói rõ chỗ sai."""
    if isinstance(goi, str) and goi.strip():
        try:
            goi = json.loads(goi)
        except ValueError:
            raise ValueError("so phải là JSON đúng mẫu.")
    if not goi:
        return None
    if not isinstance(goi, dict):
        raise ValueError("so phải là một khối {nen, tien_te, tai_khoan, hom_nay, ky}.")
    nen = str(goi.get("nen") or "facebook").lower()
    if nen not in Q.NEN:
        raise ValueError("so.nen phải là một trong: %s." % ", ".join(Q.NEN))
    for k in ("hom_nay", "ky"):
        if not isinstance(goi.get(k), list):
            raise ValueError("so.%s phải là danh sách chiến dịch (không có chiến dịch nào thì [])." % k)
    tk, ra = str(goi.get("tai_khoan") or "")[:120], {"nen": nen, "tien_te": str(goi.get("tien_te") or "VND").upper()[:5]}
    for k in ("hom_nay", "ky", "tuan"):
        ds = [_dong_nap(r, nen, tk, k) for r in goi.get(k) or []]
        if len({c["cd_id"] for c in ds}) != len(ds):
            raise ValueError("so.%s có chiến dịch lặp lại: mỗi chiến dịch một dòng." % k)
        ra[k] = ds if isinstance(goi.get(k), list) else None
    nay = {c["cd_id"]: c for c in ra["hom_nay"]}
    thap = [c["cd_id"] for c in ra["ky"] if c["cd_id"] in nay and c["chi_phi"] < nay[c["cd_id"]]["chi_phi"] * 0.98]
    if thap:
        raise ValueError("so.ky phải gồm cả hôm nay nên không thể chi ít hơn hôm nay (chiến dịch %s). Kiểm tra lại khoảng ngày." % ", ".join(thap[:3]))
    return ra


def _ghep(goc: dict, nap: dict | None, ten_ds: str) -> dict:
    """Số API (nếu có) cộng với số vừa nạp. Nền tảng đã có API thì giữ số API, không cộng hai lần."""
    d = _bo_so_cat(goc)
    that = bool(d.get("co_tai_khoan")) and d.get("che_do") != "mau"
    if not that:
        d.update(chien_dich=[], tong={})
    if nap is None or nap.get(ten_ds) is None:
        return d
    if that and any(c["nen"] == nap["nen"] for c in d["chien_dich"]):
        return d
    if that and d["chien_dich"] and (d.get("tien_te") or "VND") != nap["tien_te"]:
        raise ValueError("Tài khoản nối API dùng %s còn số vừa nạp là %s: đổi số nạp về %s rồi gọi lại." % (d.get("tien_te"), nap["tien_te"], d.get("tien_te")))
    d["chien_dich"] = d["chien_dich"] + nap[ten_ds]
    d.update(che_do="that", co_tai_khoan=True, tien_te=nap["tien_te"] if not that else d.get("tien_te"), tong=Q._cong(d["chien_dich"]))
    return d


def _can_nap() -> list:
    """Nền tảng chỉ nối bằng MCP (kể cả qua tài khoản Claude), chưa có API: phải nạp số mới chấm được."""
    try:
        import tisa_quang_cao_thiet_lap as TL
        kn = TL.ket_noi()
    except Exception:  # noqa: BLE001
        return []
    return [n for n, k in kn.items() if not k.get("api") and any(m.get("bat") and not m.get("can_dang_nhap") for m in k.get("mcp") or [])]


def cach_nap(nen: list, L: dict) -> str:
    h = _dt.date.today()
    tu = h - _dt.timedelta(days=int(L["so_ngay_xet"]) - 1)
    return ("CAN_NAP_SO (%s): nền tảng này nối qua MCP nên máy chưa có số của hôm nay. Chưa nạp thì KHÔNG tắt, bật lại, tăng hay nhân bản gì trên nền tảng này.\n"
            "1. Facebook: ads_get_ad_accounts lấy ad_account_id, currency, currency_offset. Rồi gọi ads_get_ad_entities level=campaign, fields=[id, name, effective_status, daily_budget, "
            "amount_spent, results, impressions, clicks] hai lần, lật hết trang: lần 1 date_preset=today, lần 2 time_range={\"since\":\"%s\",\"until\":\"%s\"}. "
            "Nền tảng khác: công cụ đọc tương ứng, đúng hai khoảng ngày đó.\n"
            "2. Gọi lại tisa_qc_canh op=kiem so={\"nen\":\"facebook\",\"tien_te\":\"VND\",\"tai_khoan\":\"tên\",\"hom_nay\":[{\"cd_id\":\"...\",\"ten\":\"...\",\"trang_thai\":\"ACTIVE\","
            "\"ngan_sach_ngay\":300000,\"chi_phi\":120000,\"ket_qua\":4}],\"ky\":[...]}. Bỏ các chiến dịch vừa đang tắt vừa không chi đồng nào. Nhiều tài khoản cùng loại tiền: gộp vào một so, mỗi dòng thêm \"tai_khoan\":\"tên (mã)\". Số đọc ra là tiền thật, không chia cho currency_offset. Không có results thì ghi 0; không đọc được thì dừng và báo, đừng đoán.\n"
            "Lượt này không có công cụ ads_* nghĩa là đang chạy bằng AI khác Claude, hoặc Facebook Ads trong tài khoản Claude đã hết đăng nhập: báo anh/chị mở Kết nối > Nối công cụ > Facebook Ads bấm Kiểm tra."
            % (", ".join(Q.NEN.get(n, n) for n in nen), tu.isoformat(), h.isoformat()))


CACH_META = ("Chiến dịch nạp qua MCP Meta Ads, làm bằng công cụ ads_* (client_conversation_id tự tạo 20 ký tự, scheduled_task_run=true khi chạy theo lịch):\n"
             "- TẮT: ads_update_entity entity_type=campaign fields={\"status\":\"PAUSED\"}. KHÔNG gọi ads_activate_entity sau đó, gọi là bật lại. Đọc lại effective_status bằng ads_get_ad_entities.\n"
             "- BẬT LẠI: ads_activate_entity entity_type=campaign, đúng chiến dịch trong danh sách.\n"
             "- TĂNG NGÂN SÁCH: ads_update_entity fields={\"daily_budget\": số mới nhân currency_offset} (VND nhân 1, USD nhân 100). Trả is_draft=true nghĩa là CHƯA có hiệu lực: "
             "gọi ads_activate_entity với object_ids chỉ gồm mã chiến dịch đó, rồi đọc lại daily_budget.\n"
             "- NHÂN BẢN: ads_duplicate_entity copy_requests=[{\"entity_id\": mã}]. Bản sao ở trạng thái tắt hoặc nháp; chỉ bật khi luật ghi BẬT luôn.\n"
             "Luật canh anh/chị đã lưu là lời cho phép cho đúng các việc trong danh sách trên, không thêm việc nào khác.\n")


def cham(luat: dict = None, hom_nay: dict = None, cua_so: dict = None, nk: list = None, bay_gio: float = None, nap: dict = None) -> dict:
    """Chấm luật. Truyền sẵn số (để thử) hoặc để trống thì tự đọc số thật; nap = số cộng sự vừa đọc qua MCP (_nap). Trả {viec: [...], ghi_chu: [...], tien_te}."""
    L = luat or doc_luat()
    bay_gio = bay_gio or time.time()
    nk = _nk() if nk is None else nk
    if hom_nay is None:
        hom_nay = _ghep(Q.tong_quan("hom-nay", lam_moi=True, cap="chien-dich"), nap, "hom_nay")
    if cua_so is None:
        n = int(L["so_ngay_xet"])
        h = _dt.date.today()
        cua_so = _ghep(Q.tong_quan("tuy-chon", (h - _dt.timedelta(days=n - 1)).isoformat(), h.isoformat(), cap="chien-dich"), nap, "ky")
    tt = hom_nay.get("tien_te") or "VND"
    ghi = []
    if hom_nay.get("che_do") == "mau" or not hom_nay.get("co_tai_khoan"):
        return {"viec": [], "ghi_chu": ["CHUA_CO_SO_THAT: chưa có số thật, không chấm luật được. Đọc số bằng MCP hoặc trình duyệt rồi tự áp luật."], "tien_te": tt}
    nen = set(L.get("nen") or [])
    cpa_max = float(L["cpa_toi_da"] or (hom_nay.get("muc_tieu") or {}).get("muc_tieu_cpa") or 0)
    if not cpa_max:
        ghi.append("Chưa có mức tiền tối đa mỗi kết quả (cpa_toi_da, hoặc mục tiêu CPA ở trang Quảng Cáo): bỏ qua luật CPA và nhân rộng.")

    def loc(ds):
        return [c for c in ds if (not nen or c["nen"] in nen) and _dang_chay(c)]

    nay = {c["cd_id"]: c for c in loc(hom_nay.get("chien_dich") or [])}
    ky = {c["cd_id"]: c for c in loc(cua_so.get("chien_dich") or [])}
    viec, da_xu = [], set()

    def them(c, hd, ly, **x):
        da_xu.add(c["cd_id"])
        viec.append(dict({"hanh_dong": hd, "cd": c.get("cd"), "cd_id": c["cd_id"], "nen": c["nen"], "tai_khoan": c.get("tk_ten"),
                          "ngan_sach_ngay": c.get("ngan_sach_ngay") or 0, "ly_do": ly}, **x))

    # 1. Tắt vì tiền mỗi kết quả quá đắt (cửa sổ N ngày) hoặc tiêu tiền hôm nay mà chưa có kết quả.
    if cpa_max and L["tat_khi_cpa_dat"]:
        chi_min = cpa_max * float(L["chi_toi_thieu_he_so"])
        nguong = cpa_max * (1 + float(L["bien_do_cpa_pt"]) / 100)
        for cid, c in ky.items():
            if c["chi_phi"] < chi_min:
                continue
            if c["ket_qua"] == 0:
                them(c, "tat", "%d ngày chi %s mà chưa có kết quả (ngưỡng xét %s)" % (L["so_ngay_xet"], _tien(c["chi_phi"], tt), _tien(chi_min, tt)))
            elif c["cpa"] > nguong:
                them(c, "tat", "%d ngày: %s mỗi kết quả, cao hơn mức tối đa %s quá %d%%" % (L["so_ngay_xet"], _tien(c["cpa"], tt), _tien(cpa_max, tt), L["bien_do_cpa_pt"]))
        for cid, c in nay.items():
            if cid not in da_xu and c["ket_qua"] == 0 and c["chi_phi"] >= chi_min:
                them(c, "tat", "Hôm nay chi %s mà chưa có kết quả" % _tien(c["chi_phi"], tt))

    # 2. Vượt mục tiêu tiền một ngày.
    ns = float(L["ngan_sach_ngay"] or 0)
    chi_nay = sum(c["chi_phi"] for c in nay.values())
    vuot = ns and chi_nay > ns * (1 + float(L["bien_do_ngan_sach_pt"]) / 100)
    if ns:
        ghi.append("Hôm nay đã chi %s / mục tiêu %s mỗi ngày (%.0f%%)." % (_tien(chi_nay, tt), _tien(ns, tt), chi_nay / ns * 100))
    if vuot:
        con = sorted((c for cid, c in nay.items() if cid not in da_xu), key=lambda c: (c["ket_qua"] > 0, -(c["cpa"] or 0), -c["chi_phi"]))
        if L["khi_vuot_ngan_sach"] == "chi_bao":
            ghi.append("VƯỢT mục tiêu ngày nhưng luật chọn chỉ báo, không tắt.")
        elif L["khi_vuot_ngan_sach"] == "tat_kem_nhat" and any(v["hanh_dong"] == "tat" for v in viec):
            ghi.append("VƯỢT mục tiêu ngày: đã tắt chiến dịch đắt ở trên, giữ các chiến dịch còn lại.")
        else:
            for c in (con if L["khi_vuot_ngan_sach"] == "tat_het" else con[:1]):
                them(c, "tat", "Vượt mục tiêu ngày: đã chi %s, mục tiêu %s" % (_tien(chi_nay, tt), _tien(ns, tt)), vuot_ngan_sach=True, bat_lai_sang_mai=True)

    # 3. Bật lại sáng hôm sau những chiến dịch đã tự tắt chỉ vì vượt ngân sách ngày (không bật lại chiến dịch tắt vì CPA).
    hom_nay_iso = _dt.date.today().isoformat()
    da_bat_lai = {x["cd_id"] for x in nk if x.get("hanh_dong") == "bat_lai" and x.get("ngay") == hom_nay_iso}
    for x in nk:
        if x.get("hanh_dong") == "tat" and "Vượt mục tiêu ngày" in str(x.get("ly_do")) and x.get("ngay") != hom_nay_iso \
                and bay_gio - x.get("luc", 0) < 36 * 3600 and x["cd_id"] not in da_bat_lai and not vuot:
            viec.append({"hanh_dong": "bat_lai", "cd": x.get("ten"), "cd_id": x["cd_id"], "ly_do": "Hôm qua tự tắt vì vượt mục tiêu ngày, sang ngày mới bật lại"})
            da_bat_lai.add(x["cd_id"])

    # 4. Nhân rộng chiến dịch hiệu quả, không vượt trần tổng.
    if L["nhan_rong"] != "khong" and cpa_max and not vuot:
        cpa_tot = cpa_max * float(L["cpa_tot_pt"]) / 100
        tran_tong = float(L["tran_tong_ngay"] or ns or 0)
        tong_ns = sum(float(c.get("ngan_sach_ngay") or 0) for c in nay.values())
        gan_day = {x["cd_id"] for x in nk if x.get("hanh_dong") in ("tang_ngan_sach", "nhan_ban") and bay_gio - x.get("luc", 0) < 24 * 3600}
        tot = sorted((c for cid, c in ky.items() if cid not in da_xu and cid not in gan_day and c["ket_qua"] >= L["ket_qua_toi_thieu"] and 0 < c["cpa"] <= cpa_tot),
                     key=lambda c: c["cpa"])
        if not tran_tong:
            ghi.append("Chưa đặt mục tiêu ngày hay trần tổng: nhân rộng chỉ trong trần từng chiến dịch.")
        for c in tot:
            ns_c = float(c.get("ngan_sach_ngay") or 0)
            ly = "%d ngày: %d kết quả, %s mỗi kết quả (mức hiệu quả <= %s)" % (L["so_ngay_xet"], c["ket_qua"], _tien(c["cpa"], tt), _tien(cpa_tot, tt))
            if L["nhan_rong"] == "tang_ngan_sach":
                if not ns_c:
                    them(c, "tang_ngan_sach", ly + ". Ngân sách đặt ở cấp nhóm: tăng từng nhóm %d%% (tisa_qc_bat_tat cap=nhom)" % L["tang_moi_lan_pt"], tang_pt=L["tang_moi_lan_pt"])
                    continue
                moi = ns_c * (1 + float(L["tang_moi_lan_pt"]) / 100)
                if L["tran_ngan_sach_chien_dich"]:
                    moi = min(moi, float(L["tran_ngan_sach_chien_dich"]))
                if tran_tong:
                    moi = min(moi, ns_c + max(0.0, tran_tong - tong_ns))
                if moi <= ns_c * 1.01:
                    ghi.append("%s hiệu quả nhưng đã chạm trần, không tăng thêm." % c.get("cd"))
                    continue
                tong_ns += moi - ns_c
                them(c, "tang_ngan_sach", ly, gia_tri_moi=round(moi))
            else:
                them_ns = ns_c or float(L["tran_ngan_sach_chien_dich"] or 0)
                if tran_tong and them_ns and tong_ns + them_ns > tran_tong:
                    ghi.append("%s hiệu quả nhưng nhân bản sẽ vượt trần tổng %s, không nhân." % (c.get("cd"), _tien(tran_tong, tt)))
                    continue
                tong_ns += them_ns
                them(c, "nhan_ban", ly, bat_ngay=L["nhan_rong"] == "nhan_ban_bat", ngan_sach_ban_sao=round(them_ns) if them_ns else None)
    return {"viec": viec, "ghi_chu": ghi, "tien_te": tt}


TEP_CB = Q.KHO / "canh-canh-bao.json"
_LOI_TT = ("DISAPPROV", "REJECT", "WITH_ISSUES", "ERROR", "TU_CHOI", "BI_TU_CHOI", "ACCOUNT_DISABLED", "IN_PROCESS_FAILED")


def bat_thuong(hom_nay: dict = None, tuan: dict = None, gio: float = None, luat: dict = None, nap: dict = None) -> list:
    """Dò số liệu bất thường hôm nay so với trung bình 7 ngày trước. Trả [{khoa, muc, noi_dung}] (muc: do = gấp, vang = cần xem)."""
    L = luat or doc_luat()
    if hom_nay is None:
        hom_nay = _ghep(Q.tong_quan("hom-nay", lam_moi=True, cap="chien-dich"), nap, "hom_nay")
    if tuan is None:
        h = _dt.date.today()
        tuan = _ghep(Q.tong_quan("tuy-chon", (h - _dt.timedelta(days=7)).isoformat(), (h - _dt.timedelta(days=1)).isoformat(), cap="chien-dich"), nap, "tuan")
        if nap and nap.get("tuan") is None:      # hôm nay có Facebook mà 7 ngày trước thì không: so với nhau là báo động giả
            tuan = {"chien_dich": [], "tong": {}}
    if gio is None:
        t = time.localtime()
        gio = t.tm_hour + t.tm_min / 60
    tt = hom_nay.get("tien_te") or "VND"
    ra = []
    if hom_nay.get("che_do") == "mau" or not hom_nay.get("co_tai_khoan"):
        return ra
    for e in hom_nay.get("loi") or []:
        ra.append({"khoa": "loi:%s" % e.get("tk"), "muc": "do", "noi_dung": "Không đọc được số tài khoản %s (%s): %s" % (e.get("tk"), Q.NEN.get(e.get("nen"), e.get("nen")), str(e.get("thong_bao"))[:150])})
    so_ngay = max(1, int((tuan or {}).get("so_ngay") or 7))
    tb = (tuan.get("tong") or {}) if tuan else {}
    tb_chi, tb_kq = float(tb.get("chi_phi") or 0) / so_ngay, float(tb.get("ket_qua") or 0) / so_ngay
    tb_cpa = (tb_chi / tb_kq) if tb_kq else 0
    t = hom_nay.get("tong") or {}
    chi, kq = float(t.get("chi_phi") or 0), float(t.get("ket_qua") or 0)
    phan = min(1.0, max(0.05, gio / 24))
    if tb_chi and gio >= 10 and chi > tb_chi * phan * 1.6:
        ra.append({"khoa": "chi-nhanh", "muc": "vang", "noi_dung": "Tiêu tiền nhanh bất thường: tới %dh đã chi %s, trung bình cả ngày là %s" % (int(gio), _tien(chi, tt), _tien(tb_chi, tt))})
    ns = float(L.get("ngan_sach_ngay") or 0)
    if ns and chi > ns:
        ra.append({"khoa": "vuot-ngay", "muc": "do", "noi_dung": "Đã vượt mục tiêu tiền một ngày: chi %s / mục tiêu %s" % (_tien(chi, tt), _tien(ns, tt))})
    dang = [c for c in hom_nay.get("chien_dich") or [] if _dang_chay(c)]
    if tb_chi and gio >= 11 and dang and chi == 0:
        ra.append({"khoa": "khong-tieu", "muc": "do", "noi_dung": "Có %d chiến dịch đang bật nhưng tới %dh chưa tiêu đồng nào (kiểm tra thanh toán, quảng cáo bị từ chối, lịch chạy)" % (len(dang), int(gio))})
    if tb_cpa and kq >= 3 and chi / kq > tb_cpa * 1.5:
        ra.append({"khoa": "cpa-tang", "muc": "vang", "noi_dung": "Tiền mỗi kết quả hôm nay %s, cao hơn trung bình 7 ngày (%s) %.0f%%" % (_tien(chi / kq, tt), _tien(tb_cpa, tt), (chi / kq / tb_cpa - 1) * 100)})
    if tb_kq >= 5 and gio >= 14 and kq < tb_kq * phan * 0.4:
        ra.append({"khoa": "kq-giam", "muc": "vang", "noi_dung": "Kết quả về ít bất thường: tới %dh có %.0f, trung bình cả ngày %.0f" % (int(gio), kq, tb_kq)})
    tb_cd = {c["cd_id"]: c for c in (tuan.get("chien_dich") or [])} if tuan else {}
    cpa_max = float(L.get("cpa_toi_da") or (hom_nay.get("muc_tieu") or {}).get("muc_tieu_cpa") or 0) or tb_cpa
    for c in hom_nay.get("chien_dich") or []:
        st = str(c.get("trang_thai") or "").upper()
        if any(k in st for k in _LOI_TT):
            ra.append({"khoa": "tt:%s" % c["cd_id"], "muc": "do", "noi_dung": "Chiến dịch %s đang ở trạng thái %s (bị từ chối hoặc có vấn đề)" % (c.get("cd"), c.get("trang_thai"))})
            continue
        if not _dang_chay(c):
            continue
        if cpa_max and c["ket_qua"] == 0 and c["chi_phi"] >= cpa_max * 2:
            ra.append({"khoa": "cd0:%s" % c["cd_id"], "muc": "do", "noi_dung": "%s chi %s hôm nay mà chưa có kết quả" % (c.get("cd"), _tien(c["chi_phi"], tt))})
        cu = tb_cd.get(c["cd_id"])
        if cu and cu.get("ctr") and c.get("hien_thi", 0) >= 1000 and c.get("ctr", 0) < cu["ctr"] * 0.6:
            ra.append({"khoa": "ctr:%s" % c["cd_id"], "muc": "vang", "noi_dung": "%s: tỉ lệ bấm giảm còn %.2f%% (7 ngày trước %.2f%%), mẫu quảng cáo có thể đã mệt" % (c.get("cd"), c["ctr"], cu["ctr"])})
    return ra


def bat_thuong_moi(lap_lai: bool = False, nap: dict = None) -> list:
    """Chỉ trả cảnh báo CHƯA báo hôm nay (để lịch kiểm mỗi vài giờ không gửi Zalo lặp lại)."""
    ds = bat_thuong(nap=nap)
    hom = _dt.date.today().isoformat()
    with _khoa:
        da = _doc(TEP_CB, {})
        da = {hom: da.get(hom, [])} if isinstance(da, dict) else {hom: []}
        moi = [x for x in ds if lap_lai or x["khoa"] not in da[hom]]
        da[hom] = sorted(set(da[hom]) | {x["khoa"] for x in ds})
        Q.KHO.mkdir(parents=True, exist_ok=True)
        TEP_CB.write_text(json.dumps(da, ensure_ascii=False), encoding="utf-8")
    return moi


def bat_thuong_chu(lap_lai: bool = False, so=None) -> str:
    nap = _nap(so)
    can = [n for n in _can_nap() if not nap or n != nap["nen"]]
    moi = bat_thuong_moi(lap_lai, nap)
    if not moi:
        if can:
            return ("CHUA_DO_DUOC %s: nền tảng này nối qua MCP. Gọi luôn tisa_qc_canh op=kiem rồi nạp số theo hướng dẫn ở đó; muốn dò bất thường thì nạp thêm tuan "
                    "(7 ngày trước hôm nay) và gọi lại op=bat_thuong với cùng so." % ", ".join(Q.NEN.get(n, n) for n in can))
        return "KHONG_CO_BAT_THUONG: không có gì mới cần báo (không gửi Zalo, không làm phiền anh/chị)."
    dong = ["BẤT THƯỜNG MỚI (%d): gửi Zalo admin ngay, ngắn gọn, mỗi dòng một việc, kèm đề xuất xử lý" % len(moi)]
    for x in sorted(moi, key=lambda x: x["muc"] != "do"):
        dong.append("%s %s" % ("🔴" if x["muc"] == "do" else "🟡", x["noi_dung"]))
    dong.append("Sau đó gọi tisa_qc_canh op=kiem: luật canh đang bật và cách làm tu_lam thì làm luôn việc của luật, rồi báo đã làm gì.")
    return "\n".join(dong)


TEN_HD = {"tat": "TẮT", "bat_lai": "BẬT LẠI", "tang_ngan_sach": "TĂNG NGÂN SÁCH", "nhan_ban": "NHÂN BẢN"}


def luat_chu(L: dict = None) -> str:
    L = L or doc_luat()
    tt = "đ"
    nr = {"khong": "không nhân rộng", "tang_ngan_sach": "tăng ngân sách %d%% mỗi lần" % L["tang_moi_lan_pt"],
          "nhan_ban_tam_dung": "nhân bản, bản sao để tạm dừng chờ duyệt", "nhan_ban_bat": "nhân bản và bật luôn"}[L["nhan_rong"]]
    vuot = {"tat_kem_nhat": "tắt chiến dịch kém nhất", "tat_het": "tắt tất cả tới sáng mai", "chi_bao": "chỉ báo"}[L["khi_vuot_ngan_sach"]]
    return ("LUẬT CANH QUẢNG CÁO: %s (cập nhật %s)\n- Mục tiêu tiền một ngày: %s (vượt quá %d%% thì %s; sáng hôm sau tự bật lại)\n"
            "- Tiền tối đa mỗi kết quả: %s (cao hơn %d%% trong %d ngày, đã chi ít nhất %d lần mức này thì %s)\n"
            "- Nhân rộng: %s khi có từ %d kết quả và mỗi kết quả <= %d%% mức tối đa; trần mỗi chiến dịch %s, trần tổng mỗi ngày %s\n"
            "- Nền tảng: %s · Cách làm: %s · Kiểm mỗi %s giờ") % (
        "ĐANG BẬT" if L["bat"] else "đang tắt", L["cap_nhat"] or "chưa lưu",
        ("{:,.0f} ".format(L["ngan_sach_ngay"]).replace(",", ".") + tt) if L["ngan_sach_ngay"] else "chưa đặt", L["bien_do_ngan_sach_pt"], vuot,
        ("{:,.0f} ".format(L["cpa_toi_da"]).replace(",", ".") + tt) if L["cpa_toi_da"] else "theo mục tiêu CPA ở trang Quảng Cáo",
        L["bien_do_cpa_pt"], L["so_ngay_xet"], L["chi_toi_thieu_he_so"], "tắt" if L["tat_khi_cpa_dat"] else "chỉ báo",
        nr, L["ket_qua_toi_thieu"], L["cpa_tot_pt"],
        ("{:,.0f} ".format(L["tran_ngan_sach_chien_dich"]).replace(",", ".") + tt) if L["tran_ngan_sach_chien_dich"] else "không đặt",
        ("{:,.0f} ".format(L["tran_tong_ngay"]).replace(",", ".") + tt) if L["tran_tong_ngay"] else "bằng mục tiêu ngày",
        ", ".join(L["nen"]) or "tất cả", "tự làm rồi báo" if L["phuong_thuc"] == "tu_lam" else "báo và chờ anh/chị đồng ý", int(L["tan_suat_gio"]))


def kiem_chu(so=None) -> str:
    L = doc_luat()
    nap = _nap(so)
    kq = cham(L, nap=nap)
    can = [n for n in _can_nap() if (not nap or n != nap["nen"]) and (not L.get("nen") or n in L["nen"])]
    tt = kq["tien_te"]
    dong = [luat_chu(L)]
    if not L["bat"]:
        dong.append("\nChế độ canh ĐANG TẮT: chỉ xem thử, không tự làm gì.")
    if not can and not nap and any(x.startswith("CHUA_CO_SO_THAT") for x in kq["ghi_chu"]) and (not L.get("nen") or "facebook" in L["nen"]):
        can = ["facebook"]          # chưa quét xong kết nối của Claude: vẫn chỉ đường nạp số, không để AI tự tính nhẩm
    if can:
        dong += ["", cach_nap(can, L)]
        kq["ghi_chu"] = [x for x in kq["ghi_chu"] if not x.startswith("CHUA_CO_SO_THAT")]
        kq["viec"] = [v for v in kq["viec"] if v["hanh_dong"] != "bat_lai"]      # chưa biết hôm nay đã chi bao nhiêu: nạp số xong mới bật lại
    dong += [""] + kq["ghi_chu"]
    if not kq["viec"] and can:
        dong.append("Chưa nạp số thì chưa kết luận được gì cho nền tảng trên.")
    elif not kq["viec"]:
        dong.append("KHÔNG CÓ VIỆC: mọi chiến dịch đang trong luật.")
    else:
        dong.append("VIỆC CẦN LÀM (%d), %s:" % (len(kq["viec"]), "làm ngay theo thứ tự rồi gọi tisa_qc_canh op=da_lam cho từng việc"
                                                  if L["bat"] and L["phuong_thuc"] == "tu_lam" else "báo anh/chị, chờ đồng ý rồi mới làm"))
        for i, v in enumerate(kq["viec"], 1):
            them = ""
            if v.get("gia_tri_moi"):
                them = " → ngân sách ngày %s thành %s" % (_tien(v.get("ngan_sach_ngay") or 0, tt), _tien(v["gia_tri_moi"], tt))
            if v["hanh_dong"] == "nhan_ban":
                them = " → bản sao %s%s" % ("BẬT luôn" if v.get("bat_ngay") else "để TẠM DỪNG", (", ngân sách %s" % _tien(v["ngan_sach_ban_sao"], tt)) if v.get("ngan_sach_ban_sao") else "")
            dong.append("%d. %s [%s] %s (mã %s, tài khoản %s): %s%s" % (i, TEN_HD[v["hanh_dong"]], Q.NEN.get(v.get("nen"), v.get("nen") or "?"), v.get("cd") or "?",
                                                                    v["cd_id"], v.get("tai_khoan") or "?", v["ly_do"], them))
    if nap and nap["nen"] == "facebook" and kq["viec"]:
        dong.append("\n" + CACH_META)
    dong.append("\nCách làm: TẮT, BẬT LẠI, TĂNG NGÂN SÁCH bằng tisa_qc_bat_tat (doi_tuong = mã); không được thì công cụ ghi của MCP; không có thì Trình duyệt TISA. "
                "NHÂN BẢN: MCP Meta Ads (ads_duplicate_entity) hoặc Trình duyệt TISA (nút Nhân bản), đọc lại trạng thái bản sao. "
                "Làm xong mỗi việc gọi tisa_qc_canh op=da_lam cd_id=<mã> hanh_dong=<việc> ly_do=<lý do> ket_qua=<trạng thái đọc lại>.")
    return "\n".join(dong)


def dang_ky_hub(add) -> None:
    import asyncio

    async def _canh(args):
        a = dict(args or {})
        op = str(a.pop("op", "") or "xem").lower()
        try:
            if op == "xem":
                nk = _nk()[-10:]
                return luat_chu() + ("\n\nVIỆC ĐÃ LÀM GẦN ĐÂY:\n" + "\n".join("- %s %s %s (%s): %s %s" % (
                    time.strftime("%d/%m %H:%M", time.localtime(x["luc"])), TEN_HD.get(x["hanh_dong"], x["hanh_dong"]), x.get("ten") or "", x["cd_id"],
                    x.get("ly_do") or "", x.get("ket_qua") or "") for x in nk) if nk else "")
            if op == "luu":
                return "ĐÃ LƯU.\n" + luat_chu(await asyncio.to_thread(luu_luat, a))
            if op == "kiem":
                return await asyncio.to_thread(kiem_chu, a.get("so"))
            if op == "bat_thuong":
                return await asyncio.to_thread(bat_thuong_chu, bool(a.get("lap_lai")), a.get("so"))
            if op == "da_lam":
                await asyncio.to_thread(ghi_da_lam, str(a.get("cd_id") or ""), str(a.get("hanh_dong") or ""), str(a.get("ly_do") or ""),
                                        str(a.get("ten") or ""), str(a.get("ket_qua") or ""))
                return "Đã ghi nhật ký."
        except ValueError as e:
            return "LOI: %s" % e
        return "LOI: op phải là xem, luu, kiem, bat_thuong hoặc da_lam."

    so = {"type": "number"}
    add("tisa_qc_canh", "CANH QUẢNG CÁO theo luật chủ đặt: op=xem (luật và việc đã làm), op=luu (lưu luật: mục tiêu tiền một ngày, tiền tối đa mỗi kết quả, "
        "tắt khi vượt, nhân rộng chiến dịch hiệu quả bằng tăng ngân sách hoặc nhân bản, trần), op=kiem (máy chấm luật trên số thật, trả danh sách việc: tắt, "
        "bật lại, tăng ngân sách, nhân bản kèm lý do và con số), op=bat_thuong (dò số bất thường hôm nay so với 7 ngày: tiêu nhanh, vượt ngày, không tiêu, "
        "CPA tăng, kết quả giảm, bị từ chối, tỉ lệ bấm giảm; chỉ trả cảnh báo mới), op=da_lam (ghi việc đã làm). Không tự bật, tắt gì: làm việc bằng tisa_qc_bat_tat, MCP hoặc trình duyệt.",
        {"op": {"type": "string", "description": "xem | luu | kiem | bat_thuong | da_lam"},
         "so": {"type": "object", "description": "kiem, bat_thuong: số vừa đọc qua MCP (Facebook nối qua tài khoản Claude...) khi kết quả trả CAN_NAP_SO. "
                "{nen, tien_te, tai_khoan, hom_nay: [{cd_id, ten, trang_thai, ngan_sach_ngay, chi_phi, ket_qua}], ky: [...] (số ngày xét, gồm hôm nay), tuan: [...] (7 ngày trước, tùy chọn)}"},
         "lap_lai": {"type": "boolean", "description": "bat_thuong: true để báo lại cả cảnh báo đã báo hôm nay"},
         "bat": {"type": "boolean", "description": "luu: bật/tắt chế độ canh"},
         "ngan_sach_ngay": dict(so, description="luu: mục tiêu tổng tiền quảng cáo một ngày"),
         "khi_vuot_ngan_sach": {"type": "string", "description": "luu: tat_kem_nhat | tat_het | chi_bao"},
         "bien_do_ngan_sach_pt": dict(so, description="luu: % được vượt trước khi xử lý (mặc định 10)"),
         "cpa_toi_da": dict(so, description="luu: tiền tối đa cho một kết quả"),
         "tat_khi_cpa_dat": {"type": "boolean"}, "bien_do_cpa_pt": dict(so, description="luu: % CPA được cao hơn mức tối đa (mặc định 20)"),
         "so_ngay_xet": dict(so, description="luu: số ngày xét (mặc định 3)"), "chi_toi_thieu_he_so": dict(so, description="luu: chi ít nhất N lần CPA tối đa mới kết luận (mặc định 2)"),
         "nhan_rong": {"type": "string", "description": "luu: khong | tang_ngan_sach | nhan_ban_tam_dung | nhan_ban_bat"},
         "cpa_tot_pt": dict(so, description="luu: CPA <= x% mức tối đa là hiệu quả (mặc định 80)"), "ket_qua_toi_thieu": dict(so, description="luu: số kết quả tối thiểu (mặc định 5)"),
         "tang_moi_lan_pt": dict(so, description="luu: % tăng mỗi lần, tối đa 50"), "tran_ngan_sach_chien_dich": dict(so, description="luu: trần ngân sách ngày mỗi chiến dịch"),
         "tran_tong_ngay": dict(so, description="luu: trần tổng ngân sách ngày sau nhân rộng"), "nen": {"type": "string", "description": "luu: facebook tiktok google (trống = tất cả)"},
         "phuong_thuc": {"type": "string", "description": "luu: tu_lam | hoi_truoc"}, "tan_suat_gio": dict(so, description="luu: kiểm mỗi mấy giờ (để đặt lịch)"),
         "cd_id": {"type": "string", "description": "da_lam: mã chiến dịch"}, "hanh_dong": {"type": "string", "description": "da_lam: tat | bat_lai | tang_ngan_sach | nhan_ban | bo_qua"},
         "ly_do": {"type": "string"}, "ten": {"type": "string"}, "ket_qua": {"type": "string", "description": "da_lam: trạng thái đọc lại sau khi làm"}},
        ["op"], _canh, effect="write")
