"""Bảng Giám sát công việc (V5.16, học viên báo 27/12/2026).

Lỗi gốc
-------
Chị học viên giao nhiều việc, việc không quan trọng cho chạy ngầm. Chị tưởng máy đang làm; vài ngày sau hỏi lại mới biết
việc chưa hề chạy hoặc đã kẹt rồi bỏ dở. Tự nhờ TISA Agent làm một bảng theo dõi thì nó chỉ làm được trang HTML rời, phải
chép tay lệnh dán lại vào một khung chat, và nhiều việc dán chung một khung thì lẫn lộn. Bốn nguyên nhân trong mã:
  1. Bộ não mới mặc định TẮT điều phối nên việc đã giao chỉ nằm xếp hàng (sửa ở task_store.next_owner_candidate).
  2. Việc kẹt kỹ thuật báo LẶNG đúng một lần, câu hỏi cho chủ báo một lần rồi thôi; không ai nhắc lại.
  3. Lời hứa "xong em báo" không có việc nền nào đứng sau gần như không bao giờ bị bắt (background_status.has_pending_work).
  4. Không có MỘT chỗ nào thấy hết: việc nền, Team, Giao dự án, khung chat, lệnh chạy ngầm mỗi thứ một trang, mỗi bộ não
     một bảng, và chỉ duyệt được khi vào đúng trang.

Mô-đun này là chỗ đó: gom mọi việc của mọi bộ não vào 5 ngăn (cần anh/chị quyết, đang kẹt, đang làm, đang chờ, vừa xong),
nói rõ từng việc đang ở đâu và vì sao kẹt, bấm duyệt / chọn A B C / ra lệnh ngay trên dòng. Mỗi lệnh đi THẲNG vào đúng
việc đó (trả lời của việc nền, thẻ duyệt của Team, lượt tiếp của đúng khung chat), không đi qua khung chat chung.

Ngoài bảng
==========
- Sổ việc: trợ lý ghi việc lên bảng bằng công cụ hub `tisa_so_viec` (tên, ai làm, đang ở đâu, lựa chọn, liên kết) thay vì
  tự dựng trang HTML. Chủ chọn hoặc ra lệnh trên dòng đó thì thành MỘT việc nền riêng cho đúng dòng đó.
- Lời hứa chưa thành việc: main._canh_bao_hua_suong ghi vào đây, có nút Làm luôn.
- Vòng canh: việc MỚI kẹt thì nhắn một tin gộp; việc còn tồn thì nhắc lại theo giờ chủ đặt (mặc định 8:30 và 15:00) cho
  tới khi xử lý xong. Không tự chạy lại việc nào: việc đó của điều phối và incident_desk.

Mô-đun chỉ ĐỌC các kho có sẵn, và GHI bằng đúng hàm mà trang gốc vẫn dùng. Kho riêng của nó: STATE_DIR/giam-sat/so.json.
"""
from __future__ import annotations

import asyncio
import json
import os
import re
import sqlite3
import sys
import threading
import time
import uuid
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional

import tisa_tu_lam_tiep as ttl

try:
    import config as _cfg
    STATE_DIR = Path(_cfg.STATE_DIR)
except Exception:  # noqa: BLE001
    STATE_DIR = Path(os.getenv("TISA_STATE_DIR") or Path(__file__).resolve().parent)
ROOT = Path(__file__).resolve().parent.parent
DIR = STATE_DIR / "giam-sat"
TEP = DIR / "so.json"
TRANG = "/tisa-giam-sat/"

PHUT, GIO, NGAY = 60, 3600, 86400
XEP_HANG_LAU = 30 * PHUT      # xếp hàng quá ngần này mà không có việc nào khác đang chạy thì coi là kẹt
MAT_NHIP = 6 * PHUT           # việc nền ghi nhịp tim mỗi ~20 giây; im hơn mức này là máy làm việc đã chết
CHAY_LAU = 2 * GIO            # vẫn chạy bình thường nhưng đáng để ý
IM_LAU = 30 * PHUT            # tiến trình nền / dự án không ghi gì thêm
CHAT_IM = 5 * PHUT            # khung chat có câu hỏi của chủ mà không ai trả lời
CU = 14 * NGAY                # việc đứng yên quá lâu: gom riêng, không tính vào số cần xử lý, không nhắc
XONG_GAN_DAY = 3 * NGAY
HUA_HET_HAN = 7 * NGAY
MUC_TOI_DA = 400
TU_MOI_NHIP = 3               # mỗi nhịp canh chỉ cho chạy lại tối đa ngần này việc, để không dồn một loạt cùng lúc
CAI_DAT = {"nhac": True, "gio_nhac": ["08:30", "15:00"], "bao_ket_ngay": True, "tu_lam": True}

_KHOA = threading.RLock()
_NHO: dict = {"luc": 0.0, "kq": None}
D: Dict[str, Any] = {}        # phần main.py đưa vào (gan)


# ================================================================ kho riêng
def _doc() -> dict:
    return ttl.doc_tep(TEP)


def _ghi(d: dict) -> None:
    ttl.ghi_tep(TEP, d)
    _NHO["luc"] = 0.0


def cai_dat() -> dict:
    return {**CAI_DAT, **{k: v for k, v in (_doc().get("cai_dat") or {}).items() if k in CAI_DAT}}


def dat_cai_dat(b: dict) -> dict:
    with _KHOA:
        d = _doc()
        c = {**CAI_DAT, **(d.get("cai_dat") or {})}
        for k in ("nhac", "bao_ket_ngay", "tu_lam"):
            if k in b:
                c[k] = bool(b[k])
        if "gio_nhac" in b:
            gio = []
            for g in b.get("gio_nhac") or []:
                m = re.fullmatch(r"\s*(\d{1,2})[:h](\d{2})?\s*", str(g))
                if m and int(m[1]) < 24 and int(m[2] or 0) < 60:
                    gio.append("%02d:%02d" % (int(m[1]), int(m[2] or 0)))
            c["gio_nhac"] = sorted(set(gio))[:4]
        d["cai_dat"] = c
        _ghi(d)
    return c


# ================================================================ chữ
def _gon(s, n: int = 300) -> str:
    s = re.sub(r"\[NGỮ CẢNH GIAO DIỆN:[^\]]*\]", " ", str(s or ""))
    s = re.sub(r"\[\[[A-Z_]+\]\]", " ", s)
    s = re.sub(r"[ \t]+", " ", s).strip()
    return s if len(s) <= n else s[:n - 1].rstrip() + "…"


def _mot_dong(s, n: int = 200) -> str:
    s = re.sub(r"```.*?```", " ", str(s or ""), flags=re.S)
    s = re.sub(r"[#*_`>|]+", " ", s)
    return _gon(re.sub(r"\s+", " ", s), n)


_LUA = re.compile(r"^[\s>*_\-•]*(?:\*\*)?(?:(?:phương án|lựa chọn|hướng|cách)\s+)?([A-Ea-e1-5])\s*[.):]\s*(.+?)\s*$", re.I)


def tach_lua_chon(text: str) -> tuple:
    """(câu hỏi, [{ma, chu}]) từ một câu hỏi có các dòng "A. ...", "B. ...". Cần ít nhất hai dòng liền mạch mới tính."""
    dong = [x for x in str(text or "").replace("\r", "").split("\n")]
    if len([x for x in dong if x.strip()]) == 1:      # viết liền một dòng: "... A. làm x B. làm y"
        m = re.split(r"\s+(?=(?:A|B|C|D)[.)]\s)", dong[0] if dong[0].strip() else "".join(dong))
        if len(m) >= 3:
            dong = m
    hoi, chon = [], []
    for ln in dong:
        m = _LUA.match(ln)
        ke = ("A" if not chon else chr(ord(chon[-1]["ma"]) + 1)) if m and m[1].isalpha() else str(len(chon) + 1)
        if m and m[1].upper() == ke and (not chon or chon[-1]["ma"].isalpha() == m[1].isalpha()):
            chu = re.sub(r"\*\*|__|`", "", m[2]).strip()
            chon.append({"ma": m[1].upper(), "chu": chu[:220]})
        elif chon and ln.strip() and len(chon) >= 2:
            continue
        elif ln.strip():
            hoi.append(ln.strip())
    if len(chon) < 2:
        return _gon(text, 1500), []
    for c in chon:
        c["khuyen"] = bool(re.search(r"(khuyên|nên chọn|khuyến nghị|đề xuất|recommended)", c["chu"], re.I))
    return _gon("\n".join(hoi), 1500), chon


def _sid(chat_id) -> str:
    c = str(chat_id or "")
    return c[4:] if c.startswith("web:") else ""


def _noi_chat(chat_id) -> str:
    c = str(chat_id or "")
    if c.startswith("zalo"):
        return "Zalo"
    return "Telegram" if c.lstrip("-").isdigit() else ""


def _nut(op: str, chu: str, kieu: str = "phu", nhap: str = "", bat_buoc: bool = False, xac_nhan: str = "") -> dict:
    """Một nút trên dòng việc. `nhap`: nút mở ô gõ chữ (gợi ý trong ô); `xac_nhan`: hỏi lại trước khi làm."""
    return {"op": op, "chu": chu, "kieu": kieu, "nhap": nhap, "bat_buoc": bat_buoc, "xac_nhan": xac_nhan}


def _ten_nao(root) -> str:
    r = str(root or "")
    if r in ("", "brain"):
        return "Bộ não chính"
    ten = os.path.basename(r.rstrip("/\\")) or r
    return "Bộ não chính" if ten in ("Brain Default", "brain") else ten


def _mo_nv(root, muc: str = "") -> dict:
    """Nơi mở của một việc nằm ở trang Nhiệm vụ: đúng bộ não, đúng việc (`muc` theo cách trang đó đặt mã: k: việc nền, r: nhắc hẹn)."""
    try:
        nao = D["nao_ui"](str(root or ""))
    except Exception:  # noqa: BLE001
        nao = "brain"
    return {"loai": "trang", "url": "tasks", "muc": muc, "nao": nao}


def _muc(id_: str, ngan: str, loai: str, ten: str, **k) -> dict:
    m = {"id": id_, "ngan": ngan, "loai": loai, "ten": _mot_dong(ten, 160) or "(việc không tên)", "nao": "", "o_dau": "", "ly_do": "",
         "cau_hoi": "", "lua_chon": [], "ai": "", "luc": 0.0, "tao": 0.0, "tien_do": None, "nut": [], "mo": None, "lien_ket": [],
         "ket_qua": "", "de_y": ""}
    m.update(k)
    return m


# ================================================================ nguồn 1: việc nền (Kanban)
def _tim(luc) -> str:
    try:
        t = time.localtime(float(luc))
    except (TypeError, ValueError, OverflowError):
        return ""
    return time.strftime("%H:%M" if time.strftime("%Y%j") == time.strftime("%Y%j", t) else "%H:%M ngày %d/%m", t)


def _viec_nen(t: dict, deps: list, dang_chay: int, bat: Callable[[dict], bool], now: float) -> Optional[dict]:
    tid, st, kind = str(t.get("id") or ""), str(t.get("status") or ""), str(t.get("block_kind") or "")
    if st == "blocked" and ttl.chu_bao_dung(t):       # chính chủ bảo dừng: không phải việc kẹt, không lên bảng
        return None
    md = t.get("metadata") or {}
    sid = _sid(t.get("chat_id"))
    nguoi = str(t.get("created_by") or "")
    m = _muc("kb:" + tid, "cho", "Việc nền", t.get("title") or tid, nao=_ten_nao(t.get("brain_root")),
             luc=float(t.get("updated_at") or 0), tao=float(t.get("created_at") or 0),
             mo={"loai": "chat", "sid": sid, "lui": _mo_nv(t.get("brain_root"), "k:" + tid)} if sid else _mo_nv(t.get("brain_root"), "k:" + tid),
             noi=_noi_chat(t.get("chat_id")), nguoi=nguoi)
    if nguoi.startswith("bot:"):
        m["loai"] = "Chatbot giao"
    elif nguoi.startswith("voice"):
        m["loai"] = "Việc nói bằng giọng"
    elif nguoi == "learn":
        m["loai"] = "AI tự đề xuất"
    key = str(t.get("idempotency_key") or "")
    if key.startswith("agent:"):
        m["ai"] = _ten_cong_su((key.split(":") + ["", ""])[2])
    m["lien_ket"] = [{"ten": os.path.basename(str(a.get("path") or a.get("url"))), "duong": str(a.get("path") or a.get("url"))}
                     for a in (t.get("artifacts") or [])[:6] if isinstance(a, dict) and (a.get("path") or a.get("url"))]
    ly_do = _gon(t.get("block_reason") or "", 700)
    dan = _nut("dan_them", "Ra lệnh", nhap="Gõ điều cần làm tiếp cho đúng việc này", bat_buoc=True)
    huy = _nut("huy", "Hủy việc", "do", xac_nhan="Hủy việc này?")

    if st == "blocked":
        if kind == "needs_input":
            qa = [x for x in (md.get("qa") or []) if isinstance(x, dict)]
            hoi = str((qa[-1].get("q") if qa and not qa[-1].get("a") else "") or ly_do)
            m["cau_hoi"], m["lua_chon"] = tach_lua_chon(hoi)
            m.update(ngan="can_quyet", o_dau="Đang dừng, chờ trả lời câu hỏi")
            m["nut"] = [_nut("tra_loi", "Gửi trả lời", "chinh", nhap="Gõ câu trả lời", bat_buoc=True), huy]
        elif kind == "acceptance_failed":
            m.update(ngan="can_quyet", o_dau="Làm xong nhưng tự kiểm chưa đạt", cau_hoi=ly_do)
            m["nut"] = [_nut("sua_lai", "Cho sửa lại", "chinh", nhap="Dặn thêm khi sửa (bỏ trống cũng được)"),
                        _nut("chap_nhan", "Dùng luôn kết quả này"), huy]
        elif kind == "capability":
            m.update(ngan="can_quyet", o_dau="Chờ cho phép làm thật ra ngoài",
                     cau_hoi="Việc này sẽ gửi tin, đăng bài hoặc đổi dữ liệu thật ở nơi khác. Bấm Cho phép thì việc tự làm tới cùng. "
                             "Chỉ muốn bản nháp thì bấm Ra lệnh rồi dặn rõ.")
            m["nut"] = [_nut("cap_quyen", "Cho phép", "chinh",
                             xac_nhan="Cho phép việc này tự thao tác ra ngoài (gửi, đăng, tạo đơn)?"), dan, huy]
        elif kind == "limit" and float(t.get("not_before") or 0) > now:
            m.update(o_dau=f"Gói AI hết lượt, tự chạy lại lúc {_tim(t.get('not_before'))}")
            m["nut"] = [_nut("chay", "Chạy ngay", "chinh"), huy]
        else:
            m.update(ngan="ket", o_dau="Bị dừng giữa chừng", ly_do=ly_do or kind or "Không rõ lý do")
            m["nut"] = [_nut("chay", "Chạy lại", "chinh"), dan, huy]
            if bat(t):
                m["_tu"] = ("kb:" + tid, ttl.loai_viec_nen(t))
    elif st == "review":
        m.update(ngan="can_quyet", o_dau="Đã làm xong, chờ duyệt", ket_qua=_gon(t.get("result"), 1600))
        m["nut"] = [_nut("duyet", "Duyệt", "chinh"), _nut("dan_them", "Cần sửa", nhap="Gõ điều cần sửa", bat_buoc=True), huy]
    elif st == "running":
        nhip = float(t.get("last_heartbeat_at") or 0)
        bat_dau = float(t.get("updated_at") or 0)
        m.update(ngan="dang_lam", o_dau="Đang chạy")
        box = [x for x in (md.get("inbox") or []) if isinstance(x, dict)]
        if box:
            m["o_dau"] = "Đang chạy, đã nhận lời dặn thêm"
        if nhip and now - nhip > MAT_NHIP:
            m.update(ngan="ket", o_dau="Mất tín hiệu khi đang chạy", ly_do=f"Không còn nhịp báo từ {_tim(nhip)}")
        elif not nhip and now - bat_dau > IM_LAU:
            m.update(ngan="ket", o_dau="Ghi là đang chạy nhưng không có tín hiệu nào", ly_do=f"Bắt đầu lúc {_tim(bat_dau)}")
        elif now - float(m["tao"] or now) > CHAY_LAU:
            m["de_y"] = "Chạy hơn " + _khoang(now - float(m["tao"]))
        m["nut"] = [_nut("dan_them", "Ra lệnh thêm", nhap="Gõ điều cần đổi hoặc bổ sung", bat_buoc=True),
                    _nut("huy", "Dừng việc", "do", xac_nhan="Dừng việc đang chạy này?")]
    elif st in ("triage", "ready"):
        cho_den = float(t.get("not_before") or 0)
        m["nut"] = [_nut("chay", "Chạy ngay", "chinh"), dan, huy]
        if cho_den > now:
            m["o_dau"] = f"Hẹn chạy lúc {_tim(cho_den)}"
        elif not bat(t):
            m.update(ngan="ket", o_dau="Đã giao nhưng CHƯA TỪNG CHẠY",
                     ly_do="AI tự vận hành của bộ não này đang tắt nên việc chỉ nằm xếp hàng. Bấm Chạy ngay để làm.")
            if nguoi == "learn":
                m.update(ngan="cho", o_dau="AI tự đề xuất, chưa chạy vì chưa được đồng ý", ly_do="")
        elif now - max(m["luc"], cho_den) > XEP_HANG_LAU and not dang_chay:
            m.update(ngan="ket", o_dau="Xếp hàng lâu mà chưa chạy", ly_do=f"Đã đợi {_khoang(now - max(m['luc'], cho_den))}, không có việc nào khác đang chạy.")
        else:
            m["o_dau"] = f"Xếp hàng, đang có {dang_chay} việc chạy trước" if dang_chay else "Sắp chạy"
    elif st == "todo":
        hong = [d for d in deps if d["status"] in ("cancelled", "archived", "missing", "blocked", "review")]
        ten = ", ".join("“" + _mot_dong(d["title"], 60) + "”" for d in (hong or [d for d in deps if d["status"] != "done"])[:3])
        m["nut"] = [_nut("chay", "Chạy luôn, không chờ nữa", "chinh"), dan, huy]
        if hong:
            m.update(ngan="ket", o_dau="Chờ một việc khác, mà việc đó đang kẹt hoặc đã hủy", ly_do="Đang chờ " + ten)
            m["_cha"] = ["kb:" + d["id"] for d in hong]
        else:
            m["o_dau"] = "Chờ xong " + (ten or "việc trước")
    elif st == "done":
        m.update(ngan="xong", o_dau="Đã xong", ket_qua=_gon(t.get("result"), 1600))
        if str(md.get("acceptance_check") or "") == "unverified":
            m["de_y"] = "Xong nhưng chưa tự kiểm được"
        m["nut"] = [_nut("dan_them", "Làm tiếp", nhap="Gõ điều cần làm tiếp từ kết quả này", bat_buoc=True)]
    else:
        return None
    return m


def _khoang(giay: float) -> str:
    g = max(0, int(giay))
    if g < GIO:
        return f"{max(1, g // PHUT)} phút"
    if g < NGAY:
        return f"{g // GIO} giờ" + (f" {g % GIO // PHUT} phút" if g % GIO >= 5 * PHUT and g < 6 * GIO else "")
    return f"{g // NGAY} ngày"


def _ten_cong_su(slug: str) -> str:
    try:
        return str(D["ten_cong_su"](slug) or slug)
    except Exception:  # noqa: BLE001
        return slug


# ================================================================ nguồn 2: Team
_TEN_BLOCK_TEAM = {
    "failed": "Một bước làm bị lỗi", "no_progress": "Làm lại nhiều lần mà không tiến thêm", "interrupted": "Bị ngắt giữa chừng",
    "auto_retry": "Đang đợi tự thử lại", "limit": "Gói AI hết lượt", "timeout": "Quá giờ một bước", "rejected": "Yêu cầu đã bị từ chối",
    "approval_expired": "Thẻ duyệt đã hết hạn", "acceptance_failed": "Sản phẩm chưa đạt tiêu chí", "acceptance_checking": "Đang nghiệm thu",
}


def _viec_team(t: dict, api, now: float) -> Optional[dict]:
    tid, team_id, st, kind = str(t.get("id") or ""), str(t.get("team_id") or ""), str(t.get("status") or ""), str(t.get("block_kind") or "")
    team = _team(api, team_id)
    if not team or team.get("status") == "archived":
        return None
    m = _muc("tm:" + tid, "cho", "Team " + str(team.get("name") or "").strip(), t.get("title") or t.get("intent") or tid,
             nao=_ten_nao(team.get("brain_id")), luc=float(t.get("updated_at") or 0), tao=float(t.get("created_at") or 0),
             mo={"loai": "team", "team": team_id, "sid": str(team.get("session_id") or ""), "nao": str(team.get("brain_id") or "")})
    try:
        buoc = api.teams().steps(tid)
    except Exception:  # noqa: BLE001
        buoc = []
    if buoc:
        xong = len([b for b in buoc if b["status"] == "done"])
        dang = [b for b in buoc if b["status"] == "running"]
        m["tien_do"] = {"xong": xong, "tong": len([b for b in buoc if b["status"] not in ("cancelled", "superseded")]) or len(buoc)}
        cuoi = (dang or buoc)[-1]
        m["ai"] = _ten_trong_team(api, team, str(cuoi.get("agent_key") or ""))
        m["_buoc"] = _mot_dong(cuoi.get("brief"), 140)
    ly_do = _gon(t.get("block_reason") or "", 900)
    huy = _nut("huy", "Hủy việc", "do", xac_nhan="Hủy việc này của Team?")
    lenh = _nut("dan_them", "Ra lệnh", nhap="Gõ điều cần đổi hoặc bổ sung", bat_buoc=True)
    if st == "team_running":
        m.update(ngan="dang_lam", o_dau=("Đang làm: " + m.pop("_buoc", "")) if m.get("_buoc") else "Đang làm")
        nhip = float(t.get("last_heartbeat_at") or 0)
        if nhip and now - nhip > max(MAT_NHIP, 15 * PHUT):
            m.update(ngan="ket", o_dau="Mất tín hiệu khi đang làm", ly_do=f"Không còn nhịp báo từ {_tim(nhip)}")
        m["nut"] = [lenh, _nut("huy", "Dừng việc", "do", xac_nhan="Dừng việc đang chạy này?")]
    elif st == "team_queued":
        m.update(o_dau="Đang xếp hàng trong Team", nut=[lenh, huy])
    elif st == "team_blocked":
        if kind == "waiting_user":
            aps = []
            try:
                aps = [a for a in api.runner().approvals_view(team_id, tid) if a and a.get("status") == "pending"]
            except Exception as e:  # noqa: BLE001
                print(f"[giam sat] đọc thẻ duyệt Team lỗi: {type(e).__name__}: {e}", file=sys.stderr)
            ap = aps[-1] if aps else {}
            hoi = "\n".join(x for x in (str(ap.get("title") or ""), str(ap.get("action") or ""),
                                        ("Phạm vi: " + str(ap["scope"])) if ap.get("scope") else "",
                                        ("Ảnh hưởng: " + str(ap["impact"])) if ap.get("impact") else "") if x) or ly_do
            m["cau_hoi"], m["lua_chon"] = tach_lua_chon(hoi)
            m.update(ngan="can_quyet", o_dau="Chờ duyệt để đi tiếp", the=str(ap.get("approval_id") or ""), ban=ap.get("team_rev"))
            m["nut"] = [_nut("duyet", "Duyệt", "chinh"),
                        _nut("can_sua", "Cần sửa", nhap="Gõ điều cần sửa hoặc hướng chọn", bat_buoc=True),
                        _nut("tu_choi", "Không làm", "do", nhap="Vì sao không làm", bat_buoc=True)] if ap else [huy]
        elif kind == "acceptance_review":
            acc = {}
            try:
                acc = api.runner().acceptance_view(team, tid) or {}
            except Exception:  # noqa: BLE001
                pass
            m.update(ngan="can_quyet", o_dau="Đã làm xong, chờ nghiệm thu", cau_hoi=ly_do,
                     ban=[t.get("team_rev"), acc.get("round"), acc.get("contract_version"), acc.get("output_manifest_hash")])
            m["nut"] = [_nut("nghiem_thu", "Đạt, nhận kết quả", "chinh"), _nut("nghiem_thu_sua", "Cần sửa", nhap="Gõ điều cần sửa", bat_buoc=True), huy]
        elif kind in ("failed", "no_progress", "interrupted", "auto_retry"):
            m.update(ngan="ket", o_dau=_TEN_BLOCK_TEAM[kind], ly_do=ly_do)
            hoi, chon = tach_lua_chon(ly_do)
            if chon or re.search(r"\?\s*$", ly_do):
                m.update(ngan="can_quyet", cau_hoi=hoi, lua_chon=chon, ly_do="")
            m["nut"] = [_nut("chay", "Làm lại bước này", "chinh"), _nut("tra_loi", "Trả lời / ra lệnh", nhap="Gõ câu trả lời hoặc hướng làm", bat_buoc=True), huy]
            if m["ngan"] == "ket" and kind != "auto_retry":
                m["_tu"] = ("tm:" + tid, "can_nguoi" if ttl.can_nguoi(ly_do) else "team")
        elif kind == "acceptance_checking":
            m.update(ngan="dang_lam", o_dau="Đang tự nghiệm thu", nut=[huy])
        else:
            m.update(ngan="ket", o_dau=_TEN_BLOCK_TEAM.get(kind, "Đang bị dừng"), ly_do=ly_do,
                     nut=[_nut("dan_them", "Sửa yêu cầu rồi làm tiếp", "chinh", nhap="Gõ yêu cầu mới cho việc này", bat_buoc=True), huy])
            if kind not in ("rejected", "approval_expired", "acceptance_failed"):
                m["nut"].insert(0, _nut("chay", "Chạy tiếp", "chinh"))
    elif st == "done":
        m.update(ngan="xong", o_dau="Đã xong", ket_qua=_gon(t.get("result"), 1600), tien_do=None)
    else:
        return None
    m.pop("_buoc", None)
    return m


_TEAM_NHO: dict = {}
_META_NHO: dict = {}


def _ten_trong_team(api, team: dict, key: str) -> str:
    tid = str(team.get("team_id") or "")
    hit = _META_NHO.get(tid)
    if not hit or time.time() - hit[0] > 120:
        try:
            ds = api.member_views(team)
        except Exception:  # noqa: BLE001
            ds = []
        hit = _META_NHO[tid] = (time.time(), {str(a.get("agent_key") or ""): str(a.get("name") or a.get("slug") or "") for a in ds if isinstance(a, dict)})
    return hit[1].get(key, "")


def _team(api, team_id: str) -> Optional[dict]:
    hit = _TEAM_NHO.get(team_id)
    if hit and time.time() - hit[0] < 60:
        return hit[1]
    try:
        tm = api.teams().get(team_id)
    except Exception:  # noqa: BLE001
        tm = None
    _TEAM_NHO[team_id] = (time.time(), tm)
    return tm


# ================================================================ nguồn 3: bảng Giao dự án (Đội Quân AI)
_DQ_NHO: dict = {}


def _dq_tep() -> Path:
    return Path(os.getenv("DOI_QUAN_HOME") or (Path.home() / ".doi-quan-ai")) / "board.sqlite"


def _iso(s) -> float:
    try:
        from datetime import datetime
        return datetime.fromisoformat(str(s).replace("Z", "+00:00")).timestamp()
    except (TypeError, ValueError):
        return 0.0


def _dq_doc() -> list:
    """Các việc trên bảng Giao dự án. Ô Đang chạy hỏi vài giây một lần: tệp chưa đổi thì trả bản vừa đọc."""
    p = _dq_tep()
    if not p.is_file():
        return []
    dau = []
    for duoi in ("", "-wal"):
        try:
            st = os.stat(str(p) + duoi)
            dau.append((st.st_mtime_ns, st.st_size))
        except OSError:
            dau.append(None)
    if _DQ_NHO.get("dau") == (str(p), dau):
        return _DQ_NHO["ds"]
    c = sqlite3.connect(p.as_uri() + "?mode=ro", uri=True, timeout=3)
    try:
        out = []
        for id_, data in c.execute("SELECT id, data FROM docs WHERE col='results'"):
            try:
                r = json.loads(data)
            except ValueError:
                continue
            if isinstance(r, dict) and not r.get("demo"):
                r["id"] = id_
                out.append(r)
        _DQ_NHO.update(dau=(str(p), dau), ds=out)
        return out
    finally:
        c.close()


def _viec_dq(r: dict, now: float) -> Optional[dict]:
    st, plan = str(r.get("status") or ""), [p for p in (r.get("plan") or []) if isinstance(p, dict)]
    luc = _iso(r.get("updated") or r.get("created")) or _iso(r.get("created"))
    xong = len([p for p in plan if p.get("state") in ("done", "given", "skip")])
    m = _muc("dq:" + str(r["id"]), "cho", "Giao dự án", r.get("title") or r.get("task") or r["id"], nao=_ten_nao(r.get("brain")),
             luc=luc, tao=_iso(r.get("created")), mo={"loai": "du_an", "viec": str(r["id"])},
             tien_do={"xong": xong, "tong": len(plan)} if plan else None, ket_qua=_gon(r.get("summary"), 1600))
    hong = [p for p in plan if p.get("state") == "err"]
    can = [p for p in plan if p.get("state") == "duyet"]
    chu = [p for p in plan if p.get("state") == "owner"]
    lam_tiep = _nut("chay", "Cho làm tiếp", "chinh")
    dan = _nut("dan_them", "Ra lệnh", nhap="Gõ điều cần đội làm hoặc sửa", bat_buoc=True)
    if st == "hang-doi":
        lau = now - luc
        m.update(ngan="ket" if lau > IM_LAU else "cho", o_dau="Đội chưa nhận việc" if lau > IM_LAU else "Đang chờ đội nhận việc", nut=[lam_tiep, dan] if lau > IM_LAU else [dan])
        if lau > IM_LAU:
            m["_tu"] = (m["id"], "du_an")
    elif st in ("dang-chay", "da-duyet", "cho-that", "can-sua"):
        if plan and xong == len(plan):
            m.update(ngan="xong", o_dau="Đã xong", nut=[dan])
        else:
            dang = next((p for p in plan if p.get("state") in ("run", "dang", "doing")), None)
            ai = str((dang or {}).get("agent") or "")
            m.update(ngan="dang_lam", ai=_ten_cong_su(ai) if _ten_cong_su(ai) != ai else "", ket_qua="",
                     o_dau="Đang làm" + (": " + _mot_dong(dang.get("viec"), 120) if dang else ""),
                     nut=[dan, _nut("tam_dung", "Dừng việc", "do", xac_nhan="Dừng việc đang chạy này? Phần đã xong vẫn giữ nguyên, bấm Cho làm tiếp là đội làm nốt.")])
            if now - luc > IM_LAU:
                m["_tu"] = (m["id"], "du_an")
                m.update(ngan="ket", o_dau=f"Đội im lặng {_khoang(now - luc)}", nut=[lam_tiep, dan],
                         ly_do="Phần chưa xong: " + "; ".join(_mot_dong(p.get("viec"), 80) for p in plan if p.get("state") not in ("done", "given", "skip"))[:400])
    elif st == "cho-duyet":
        m.update(ngan="can_quyet", o_dau="Làm xong, chờ xem và duyệt" + (f" ({len(can)} phần)" if can else ""))
        if hong or chu:
            m["ly_do"] = "; ".join(["Phần lỗi: " + _mot_dong(p.get("viec"), 80) for p in hong[:3]] +
                                   ["Phần cần tự làm: " + _mot_dong(p.get("viec"), 80) for p in chu[:3]])
        m["nut"] = [_nut("duyet", "Duyệt", "chinh"), _nut("dan_them", "Cần sửa", nhap="Gõ điều cần sửa", bat_buoc=True),
                    _nut("ket_thuc", "Kết thúc việc", "do", xac_nhan="Kết thúc việc này, bỏ qua phần chưa xong?")]
        if hong:
            m["nut"].insert(1, lam_tiep)
    elif st == "dung":
        m.update(ngan="cho", o_dau="Đang tạm dừng", nut=[lam_tiep])
    elif st == "xong":
        if now - luc > XONG_GAN_DAY:
            return None
        m.update(ngan="xong", o_dau="Đã xong", nut=[dan])
    else:
        return None
    return m


# ================================================================ nguồn 4: khung chat và lệnh chạy ngầm
def _ten_luot(chu) -> str:
    """Tên của một lượt chat: câu người dùng gõ, bỏ các khối máy gắn ở đầu tin. Lượt /goal lấy chính mục tiêu (vòng sau máy tự nhắn)."""
    chu = str(chu or "")
    muc_tieu = re.match(r"\s*\[MỤC TIÊU:\s*([^\n]+)", chu)
    if muc_tieu:
        return _gon("Mục tiêu: " + muc_tieu.group(1), 160)
    import share_render
    return _gon(share_render.chu_nguoi_go(chu), 160) or "Đang trả lời"


def _luot(now: float) -> list:
    """Lượt đang trả lời trong các khung chat, dừng được ngay tại dòng. Lượt của cuộc gọi không có ô chat nào đứng sau thì thôi nút: việc
    của nó là một dòng việc nền riêng, dừng ở dòng đó."""
    ra, dang = [], set()
    try:
        import luot_dang_chay
        song = {str(v.get("chat_id") or "") for v in list(luot_dang_chay._SONG.values())}
        for v in list(luot_dang_chay._DANG.values()):
            cid = str(v.get("chat_id") or "")
            if cid not in song or cid in dang or cid.startswith("bot"):
                continue
            dang.add(cid)
            sid = _sid(cid)
            at = float(v.get("at") or now)
            m = _muc("lc:" + cid, "dang_lam", "Khung chat", _ten_luot(v.get("user_text")), nao=_ten_nao(v.get("vault")),
                     luc=at, tao=at, o_dau="Đang trả lời trong khung chat", mo={"loai": "chat", "sid": sid} if sid else None, noi=_noi_chat(cid))
            if sid and _dang_tra_loi(sid):
                m["nut"] = [_nut("huy", "Dừng việc", "do", xac_nhan="Dừng việc đang chạy này? Phần đã xong vẫn giữ nguyên.")]
            if now - at > CHAY_LAU:
                m["de_y"] = "Chạy hơn " + _khoang(now - at)
            ra.append(m)
    except Exception as e:  # noqa: BLE001
        print(f"[giam sat] đọc lượt đang chạy lỗi: {type(e).__name__}: {e}", file=sys.stderr)
    return ra


def _chat(now: float) -> list:
    """Lượt đang trả lời, và khung chat mà tin cuối là của chủ nhưng không ai trả lời (lượt bị ngắt, máy khởi động lại)."""
    ra = _luot(now)
    dang = {m["id"][3:] for m in ra}
    try:
        dong = D["sessions"]()._read(
            """SELECT s.id AS sid, s.title AS title, s.channel AS channel, s.brain AS brain, m.content AS content, m.ts AS ts
               FROM sessions s JOIN messages m ON m.id=(SELECT MAX(id) FROM messages WHERE session_id=s.id)
               WHERE s.archived=0 AND s.updated_at > ? AND m.role='user' AND m.ts < ?
                 AND (s.channel='web' OR s.channel LIKE 'agent:%') ORDER BY m.ts DESC LIMIT 60""",
            (now - 30 * NGAY, now - CHAT_IM))
        dung = _doc().get("dung") or {}
        for r in dong:
            sid = str(r["sid"])
            if "web:" + sid in dang or _dang_tra_loi(sid) or float(dung.get(sid) or 0) >= float(r["ts"]):     # chủ đã bấm Dừng lượt đó
                continue
            kenh = str(r["channel"] or "")
            m = _muc("ch:" + sid, "ket", "Khung chat", _gon(r["content"], 160), nao=_ten_nao(r["brain"]), luc=float(r["ts"]), tao=float(r["ts"]),
                     ai=_ten_cong_su(kenh[6:]) if kenh.startswith("agent:") else "", o_dau="Đã nhắn nhưng chưa có câu trả lời",
                     ly_do="Lượt trả lời bị ngắt giữa chừng (tắt máy, khởi động lại hoặc hết lượt).",
                     mo={"loai": "chat", "sid": sid})
            m["_tu"] = (m["id"], "chat")
            m["nut"] = [_nut("lam_tiep", "Làm tiếp", "chinh"), _nut("dan_them", "Ra lệnh", nhap="Gõ lệnh gửi vào đúng khung chat này", bat_buoc=True),
                        _nut("bo", "Bỏ qua")]
            ra.append(m)
    except Exception as e:  # noqa: BLE001
        print(f"[giam sat] đọc khung chat dừng ngang lỗi: {type(e).__name__}: {e}", file=sys.stderr)
    return ra


def ghi_dung(sid: str) -> None:
    """Chủ vừa bấm Dừng trong khung chat này: câu đang dở là chủ bỏ, không phải bị ngắt, đừng tự làm tiếp."""
    sid = str(sid or "").strip()
    if not sid:
        return
    with _KHOA:
        d = _doc()
        now = time.time()
        d["dung"] = {**{k: v for k, v in (d.get("dung") or {}).items() if now - float(v or 0) < 30 * NGAY}, sid: now}
        d["hua"] = [x for x in d.get("hua") or [] if _sid(x.get("chat_id")) != sid]
        _ghi(d)


def _dang_tra_loi(sid: str) -> bool:
    try:
        return bool(D["chat_dang_chay"](sid))
    except Exception:  # noqa: BLE001
        return False


def _tien_trinh(now: float) -> list:
    ra = []
    try:
        import tien_trinh_nen
        import tisa_viec_ngam
        for j in tien_trinh_nen.dang_chay():
            th = tisa_viec_ngam.bo_sung(j)
            sid, bd = _sid(j.get("chat_id")), float(j.get("bat_dau") or now)
            ghi = float(th.get("ghi_luc") or 0)
            m = _muc("jb:" + str(j.get("id")), "dang_lam", "Lệnh chạy ngầm", th.get("ten") or j.get("mo_ta") or "Lệnh chạy ngầm", nao=_ten_nao(j.get("brain_root")),
                     luc=ghi or bd, tao=bd, o_dau=_gon(th.get("tien_do"), 160) or "Đang chạy", mo={"loai": "chat", "sid": sid} if sid else None,
                     nut=[_nut("huy", "Dừng lệnh", "do", xac_nhan="Dừng lệnh đang chạy ngầm này?")])
            if ghi and now - ghi > IM_LAU:
                m.update(ngan="ket", ly_do=f"Lệnh vẫn mở nhưng không ghi thêm gì đã {_khoang(now - ghi)}")
            elif now - bd > CHAY_LAU:
                m["de_y"] = "Chạy hơn " + _khoang(now - bd)
            ra.append(m)
    except Exception as e:  # noqa: BLE001
        print(f"[giam sat] đọc lệnh chạy ngầm lỗi: {type(e).__name__}: {e}", file=sys.stderr)
    return ra


def _dinh_ky(now: float) -> list:
    """Việc định kỳ, nhắc hẹn và việc từ webhook đang chạy đúng lúc này. Đọc thẳng sổ trong bộ nhớ của từng nơi, dừng được tại dòng."""
    ra = []
    dung = [_nut("huy", "Dừng việc", "do", xac_nhan="Dừng lượt đang chạy này? Lịch của việc vẫn giữ nguyên.")]
    try:
        lf = D["loops"]()
        dang = lf._running
        if dang:
            root, slug = dang
            lp = lf.get_loop(root, slug) or {}
            ra.append(_muc(f"lp:{root}|{slug}", "dang_lam", "Việc định kỳ", lp.get("name") or slug, nao=_ten_nao(root), luc=now, tao=float(getattr(lf, "_running_at", 0) or 0),
                           o_dau="Đang chạy lượt này", mo=_mo_nv(root), nut=list(dung)))
    except Exception as e:  # noqa: BLE001
        print(f"[giam sat] đọc việc định kỳ đang chạy lỗi: {type(e).__name__}: {e}", file=sys.stderr)
    try:
        rf = D["reminders"]()
        if rf._dang_chay:
            thay = set()        # bộ não chính có hai tên ("brain" và đường dẫn thật): một nhắc hẹn chỉ kể một lần
            tu = getattr(rf, "_chay_tu", {})
            for root in dict.fromkeys(str(b) for b in (D["brains"]() or [])):
                for r in rf._load(root).get("reminders", []):
                    rid = r.get("id")
                    if rid in rf._dang_chay and rid not in thay:
                        thay.add(rid)
                        ra.append(_muc(f"rm:{root}|{rid}", "dang_lam", "Nhắc hẹn", r.get("label") or r.get("text"), nao=_ten_nao(root), luc=now,
                                       tao=float(tu.get(rid) or now), o_dau="Đang chạy", mo=_mo_nv(root, f"r:{rid}"), nut=list(dung)))
            for rid in set(rf._dang_chay) - thay:       # xoá khỏi lịch lúc đang chạy: lượt đó vẫn chạy tới xong, phải thấy mới tắt được
                ra.append(_muc(f"rm:|{rid}", "dang_lam", "Nhắc hẹn", "Nhắc hẹn đã xoá khỏi lịch", luc=now, tao=float(tu.get(rid) or now), o_dau="Lượt đang chạy dở", nut=list(dung)))
    except Exception as e:  # noqa: BLE001
        print(f"[giam sat] đọc nhắc hẹn đang chạy lỗi: {type(e).__name__}: {e}", file=sys.stderr)
    try:
        ww = sys.modules.get("webhook_worker")
        for eid, v in list(ww.AI_DANG.items()) if ww else []:
            ra.append(_muc("wh:" + eid, "dang_lam", "Webhook", v.get("name") or "Việc từ webhook", nao=_ten_nao(v.get("brain")), luc=float(v["at"]), tao=float(v["at"]),
                           o_dau="Đang chạy", nut=[_nut("huy", "Dừng việc", "do", xac_nhan="Dừng việc đang chạy này?")], _du_an=str(v.get("job_id") or "")))
    except Exception as e:  # noqa: BLE001
        print(f"[giam sat] đọc webhook đang chạy lỗi: {type(e).__name__}: {e}", file=sys.stderr)
    return ra


def _bo_trung(ds: list) -> list:
    """Một việc chỉ một dòng: lượt AI của một dự án đã nằm trong dòng dự án, việc giao bằng giọng đã có dòng việc nền."""
    du_an = {m["id"][3:] for m in ds if m["id"].startswith("dq:") and m["ngan"] in ("dang_lam", "ket")}
    giong = {(m.get("mo") or {}).get("sid") for m in ds if m["id"].startswith("kb:") and str(m.get("nguoi") or "").startswith("voice")}
    ra = []
    for m in ds:
        if m.pop("_du_an", "") in du_an and m["id"].startswith("wh:"):
            continue
        if m["id"].startswith("lc:") and not m["nut"] and (m.get("mo") or {}).get("sid") in giong:
            continue
        ra.append(m)
    return ra


# ================================================================ nguồn 5: lịch tự động
def _lich(root: str, now: float) -> tuple:
    """(mục cần chú ý, số lịch đang chờ tới giờ). Lịch chạy đúng giờ thì không liệt kê: trang Nhiệm vụ đã có."""
    ra, cho = [], 0
    try:
        lf = D["loops"]()
        st_all = lf.read_state(root)
        for lp in lf.list_loops(root):
            v = lf.loop_view(root, lp, st_all)
            ten, slug = v.get("name") or v.get("slug"), str(v.get("slug") or "")
            if v.get("running"):
                continue        # _dinh_ky đã kể
            elif v.get("auto_paused_reason"):
                ra.append(_muc(f"lp:{root}|{slug}", "ket", "Việc định kỳ", ten, nao=_ten_nao(root), luc=float(v.get("last_run") or 0), o_dau="Tự tạm dừng sau nhiều lần lỗi",
                               ly_do=_gon(v.get("auto_paused_reason"), 500), mo=_mo_nv(root), nut=[_nut("chay", "Bật chạy lại", "chinh")]))
            elif v.get("enabled"):
                cho += 1
    except Exception as e:  # noqa: BLE001
        print(f"[giam sat] đọc việc định kỳ lỗi: {type(e).__name__}: {e}", file=sys.stderr)
    try:
        for r in D["reminders"]().pending_views(root):
            tre = now - float(r.get("due_at") or now)
            if tre > IM_LAU and not r.get("running"):
                ra.append(_muc(f"rm:{root}|{r.get('id')}", "ket", "Nhắc hẹn", r.get("label") or r.get("text"), nao=_ten_nao(root), luc=float(r.get("due_at") or 0),
                               o_dau=f"Quá giờ hẹn {_khoang(tre)} mà chưa chạy", ly_do=_gon(r.get("error"), 400), mo=_mo_nv(root, f"r:{r.get('id')}")))
            else:
                cho += 1
    except Exception as e:  # noqa: BLE001
        print(f"[giam sat] đọc nhắc hẹn lỗi: {type(e).__name__}: {e}", file=sys.stderr)
    return ra, cho


# ================================================================ sổ việc do trợ lý ghi, và lời hứa chưa thành việc
_MO_TA_TT = {"cho_sep": "can_quyet", "ket": "ket", "dang_lam": "dang_lam", "cho": "cho", "xong": "xong"}


def _so_viec(d: dict, theo: Dict[str, dict], now: float) -> list:
    ra = []
    for x in d.get("so") or []:
        ngan = _MO_TA_TT.get(str(x.get("trang_thai") or ""), "cho")
        if ngan == "xong" and now - float(x.get("luc") or 0) > XONG_GAN_DAY:
            continue
        nut = [_nut("ra_lenh", "Ra lệnh", nhap="Gõ lệnh cho đúng việc này", bat_buoc=True), _nut("xong", "Đã xong"), _nut("bo", "Bỏ khỏi bảng", "do", xac_nhan="Bỏ việc này khỏi bảng?")]
        m = _muc("so:" + x["id"], ngan, "Sổ việc", x.get("ten"), nao=_ten_nao(x.get("nao")), ai=str(x.get("ai") or ""), luc=float(x.get("luc") or 0),
                 tao=float(x.get("tao") or 0), o_dau=_gon(x.get("o_dau"), 300), cau_hoi=_gon(x.get("cau_hoi"), 1500), lua_chon=x.get("lua_chon") or [],
                 lien_ket=x.get("lien_ket") or [], nut=nut, mo={"loai": "chat", "sid": _sid(x.get("chat_id"))} if _sid(x.get("chat_id")) else None)
        if ngan == "xong":
            m.update(o_dau="Đã xong", ly_do=m["o_dau"], cau_hoi="", lua_chon=[], nut=[nut[0], nut[2]])
        v = theo.get("kb:" + str(x.get("viec_nen") or "")) or theo.get("tm:" + str(x.get("viec_nen") or ""))
        if v and ngan != "xong":       # dòng sổ đã có việc thật đứng sau: trạng thái lấy của việc thật, tên và liên kết giữ của sổ
            v["_an"] = True
            for k in ("ngan", "o_dau", "ly_do", "tien_do", "de_y", "ket_qua"):
                m[k] = v[k]
            if v.get("hen"):
                m["hen"] = v["hen"]
            m["luc"] = max(m["luc"], v["luc"])
            m["lenh"] = _gon(x.get("lenh"), 400)
            m["viec"] = v["id"]
            m["nut"] = v["nut"] + [_nut("xong", "Cất khỏi bảng")] if v["ngan"] == "xong" else v["nut"]
            m["cau_hoi"], m["lua_chon"] = (v["cau_hoi"], v["lua_chon"]) if v["ngan"] == "can_quyet" else ("", [])
            m["ai"] = m["ai"] or v["ai"]
        elif x.get("viec_nen") and ngan == "dang_lam":       # việc thật đã bị hủy, xóa hoặc xong quá lâu
            m.update(ngan="ket", o_dau="Việc nền của dòng này không còn (đã hủy hoặc đã cất)", ly_do="Ra lệnh lại để làm tiếp.")
        ra.append(m)
    return ra


def _hua(d: dict, now: float, ds: list) -> list:
    ra = []
    for x in d.get("hua") or []:
        if x.get("dong") or now - float(x.get("luc") or 0) > HUA_HET_HAN or _hua_da_xu_ly(x, ds):
            continue
        sid = _sid(x.get("chat_id"))
        ngat = x.get("loai") == "ngat"
        m = _muc("hw:" + x["id"], "ket", "Khung chat" if ngat else "Lời hứa trong chat", x.get("ten"), nao=_ten_nao(x.get("nao")), luc=float(x["luc"]), tao=float(x["luc"]),
                 o_dau="Máy khởi động lại khi đang làm dở" if ngat else "AI hẹn báo lại nhưng KHÔNG có việc nào đang chạy", ly_do="“" + _gon(x.get("cau"), 300) + "”",
                 mo={"loai": "chat", "sid": sid} if sid else None, noi=_noi_chat(x.get("chat_id")),
                 nut=[_nut("lam_luon", "Làm nốt" if ngat else "Làm luôn", "chinh"), _nut("dan_them", "Ra lệnh", nhap="Gõ lệnh cho việc này", bat_buoc=True), _nut("bo", "Không cần nữa")])
        if x.get("cho_chu"):         # câu trả lời kết bằng việc nhờ chủ: AI đang chờ chủ, tự nhắn "làm luôn" là vô ích
            m.update(ngan="can_quyet", o_dau="AI đang chờ trả lời trong khung chat")
        else:
            m["_tu"] = ("hw@" + str(x.get("chat_id") or ""), "hua")
        ra.append(m)
    return ra


_CAU_HUA = re.compile(r"(báo (lại|ngay|cho|kết quả)|xong (em|mình|tôi|tao|sẽ)|(em|mình|tôi) sẽ|có kết quả|gửi (lại|ngay)|report back|let you know)", re.I)


def ghi_hua(brain_root: str, chat_id: str, loi_nguoi_dung: str, cau_tra_loi: str, loai: str = "") -> Optional[str]:
    """Lượt vừa rồi hứa báo lại mà không có việc nào đứng sau: ghi một dòng, vài phút sau tự cho làm luôn. Một khung chat chỉ
    giữ một dòng. loai="ngat": lượt bị khởi động lại cắt ngang sau khi đã làm một số thao tác ra ngoài."""
    cid = str(chat_id or "").strip()
    if not cid or cid.startswith("bot"):
        return None
    cau = next((c for c in re.split(r"(?<=[.!?…])\s+|\n+", str(cau_tra_loi or "")) if _CAU_HUA.search(c)), "") or str(cau_tra_loi or "")[-240:]
    with _KHOA:
        d = _doc()
        ds = [x for x in d.get("hua") or [] if x.get("chat_id") != cid and time.time() - float(x.get("luc") or 0) < HUA_HET_HAN]
        x = {"id": uuid.uuid4().hex[:10], "nao": str(brain_root or ""), "chat_id": cid, "ten": _gon(loi_nguoi_dung, 160) or _mot_dong(cau, 120),
             "loi": _gon(loi_nguoi_dung, 3000), "cau": _mot_dong(cau, 300), "luc": time.time(), "loai": loai,
             "cho_chu": loai != "ngat" and ttl.dang_cho_chu(cau_tra_loi)}
        d["hua"] = (ds + [x])[-60:]
        _ghi(d)
    return x["id"]


def hua_the_nao(chat_id: str) -> str:
    """Lời hứa vừa ghi của khung chat này: "tu_lam" (vài phút nữa tự làm), "cho_chu" (AI đang chờ chủ), "" (nhờ chủ bấm)."""
    d = _doc()
    x = next((h for h in d.get("hua") or [] if h.get("chat_id") == str(chat_id or "") and not h.get("dong")), None)
    if not x:
        return ""
    if x.get("cho_chu"):
        return "cho_chu"
    h = ttl.hen("hw@" + str(x.get("chat_id") or ""), "hua", float(x.get("luc") or 0)) if cai_dat()["tu_lam"] else None
    return "tu_lam" if h and not h["het"] else ""


_DONG_HUA = re.compile(r"(làm (luôn|ngay|tiếp|đi)|giao việc nền|chạy (luôn|ngay|đi)|thôi (khỏi|không cần)|không cần nữa|do it now|queue it)", re.I)


def _hua_da_xu_ly(x: dict, ds: list) -> bool:
    """Chủ đã nhắn tiếp "làm luôn / thôi khỏi" trong khung chat đó, hoặc sau lời hứa đã có một việc thật được giao từ đó."""
    sid, luc = _sid(x.get("chat_id")), float(x.get("luc") or 0)
    if not sid:
        return False
    if any((m.get("mo") or {}).get("sid") == sid and m["tao"] > luc and m["id"].startswith(("kb:", "tm:", "jb:")) for m in ds):
        return True
    try:
        for r in D["sessions"]()._read("SELECT content FROM messages WHERE session_id=? AND role='user' AND ts>? ORDER BY ts LIMIT 20", (sid, luc)):
            if _DONG_HUA.search(_gon(r["content"], 400)):
                return True
    except Exception as e:  # noqa: BLE001
        print(f"[giam sat] đọc khung chat có lời hứa lỗi: {type(e).__name__}: {e}", file=sys.stderr)
    return False


def vua_giao_noi_khac(chat_id: str = "") -> bool:
    """Lượt vừa rồi có giao cho Team hay bảng Giao dự án không (hai nơi dải việc nền của khung chat không đếm): khi đó
    lời "xong em báo" có việc thật đứng sau, không phải hứa suông. Chỉ tính việc sinh ra TRONG lượt này."""
    moc = time.time() - 180
    try:
        import luot_dang_chay
        at = [float(v.get("at") or 0) for v in list(luot_dang_chay._DANG.values()) if str(v.get("chat_id") or "") == str(chat_id or "")]
        moc = max(at) if at and max(at) else moc
    except Exception:  # noqa: BLE001
        pass
    try:
        if any(str(t.get("lane") or "") == "team" and float(t.get("created_at") or 0) >= moc for t in D["tasks"]().store.watch_rows(moc)["rows"]):
            return True
        return any(_iso(r.get("created")) >= moc for r in _dq_doc())
    except Exception:  # noqa: BLE001
        return False


# ================================================================ gom tất cả
def gom(moi: bool = False) -> dict:
    """Toàn cảnh, nhớ 3 giây (trang hỏi lại mỗi 8 giây, nhiều tab mở cùng lúc chỉ tốn một lần đọc)."""
    with _KHOA:
        if not moi and _NHO["kq"] and time.time() - _NHO["luc"] < 3:
            return _NHO["kq"]
        kq = _gom()
        _NHO.update(luc=time.time(), kq=kq)
        return kq


def _gom() -> dict:
    now, ds, loi = time.time(), [], []
    api = None
    try:
        store = D["tasks"]().store
        w = store.watch_rows(now - XONG_GAN_DAY)
        rows = w["rows"]
        nen = [t for t in rows if str(t.get("lane") or "") != "team"]
        dem = len([t for t in nen if t["status"] == "running" and not str(t.get("created_by") or "").startswith("voice")])
        nho_bat: dict = {}

        def bat(t):
            root = str(t.get("brain_root") or "")
            if root not in nho_bat:
                nho_bat[root] = store.board_mode(root)
            return nho_bat[root] == "auto" or store.will_run(str(t["id"]))
        for t in nen:
            m = _viec_nen(t, w["deps"].get(str(t["id"]), []), dem, bat, now)
            if m:
                ds.append(m)
        team = [t for t in rows if str(t.get("lane") or "") == "team"]
        if team:
            api = D["team"]()
            for t in team:
                m = _viec_team(t, api, now)
                if m:
                    ds.append(m)
    except Exception as e:  # noqa: BLE001 - một nguồn hỏng không được làm trắng cả bảng
        loi.append("việc nền"); print(f"[giam sat] đọc việc nền lỗi: {type(e).__name__}: {e}", file=sys.stderr)
    try:
        ds += [m for m in (_viec_dq(r, now) for r in _dq_doc()) if m]
    except Exception as e:  # noqa: BLE001
        loi.append("Giao dự án"); print(f"[giam sat] đọc bảng dự án lỗi: {type(e).__name__}: {e}", file=sys.stderr)
    ds = _bo_trung(ds + _chat(now) + _tien_trinh(now) + _dinh_ky(now))
    cho_gio = 0
    try:
        goc = [str(b) for b in (D["brains"]() or [])]
    except Exception:  # noqa: BLE001
        goc = []
    for root in dict.fromkeys(goc):
        a, n = _lich(root, now)
        ds += a
        cho_gio += n
    with _KHOA:
        d = _doc()
    tu_bat, rieng, tu = cai_dat()["tu_lam"], ttl.moc_rieng(), []
    _gan_hen(ds, now, tu_bat, rieng, tu)
    theo = {m["id"]: m for m in ds}
    so = _so_viec(d, theo, now)
    ds = so + [m for m in ds if not m.get("_an")]
    chat_dang = {(m.get("mo") or {}).get("sid") for m in ds if m["id"].startswith(("lc:", "ch:"))}
    hua = [m for m in _hua(d, now, ds) if not (m.get("mo") or {}).get("sid") or m["mo"]["sid"] not in chat_dang]
    _gan_hen(hua, now, tu_bat, rieng, tu)
    ds += hua
    an = d.get("an") or {}
    for m in ds:
        m.pop("_an", None)
        m["cu"] = m["ngan"] in ("can_quyet", "ket", "cho") and now - (m["luc"] or now) > CU
        h = an.get(m["id"])
        if h and (h.get("den") or 0) > now and float(h.get("luc") or 0) >= m["luc"]:
            m["an"] = float(h["den"])
    _NHO["tu"] = tu
    _gan_phien(ds)
    thu = {"can_quyet": 0, "ket": 1, "dang_lam": 2, "cho": 3, "xong": 4}
    ds.sort(key=lambda m: (thu[m["ngan"]], -m["luc"]))
    ds = ds[:MUC_TOI_DA]
    tinh = [m for m in ds if not m["cu"] and not m.get("an")]
    return {"ok": True, "luc": now, "viec": ds, "cho_gio": cho_gio, "loi": loi, "cai_dat": cai_dat(),
            "dem": {k: len([m for m in tinh if m["ngan"] == k]) for k in thu}, "nao": sorted({m["nao"] for m in ds if m["nao"]})}


def _gan_hen(ds: list, now: float, tu_bat: bool, rieng: float, tu: list) -> None:
    """Việc dừng mà TISA Agent tự chạy lại được (tisa_tu_lam_tiep) thì KHÔNG phải việc kẹt: chuyển sang Đang chờ kèm giờ chạy lại.
    Hết số lần mà vẫn dừng mới để ở Đang kẹt. `tu` gom các dòng có lịch cho chay_tu."""
    co_hen = set()
    for m in ds:
        khoa, loai = m.pop("_tu", None) or ("", "")
        if not loai or m["ngan"] != "ket" or not tu_bat or (rieng and m["tao"] < rieng) or (loai == "du_an" and not ttl.giu_bang()):
            continue
        h = ttl.hen(khoa, loai, m["luc"], now)
        if not h:
            continue
        if h["het"]:
            m["ly_do"] = "\n".join(x for x in (m["ly_do"], f"TISA Agent đã tự chạy lại {h['da']} lần mà vẫn dừng.") if x)
            continue
        khi = "ngay bây giờ" if h["toi"] <= now + 90 else "lúc " + _tim(h["toi"])
        m["hen"] = h["toi"]
        tu.append({"id": m["id"], "khoa": khoa, "loai": loai, "toi": h["toi"], "lan": h["lan"], "tong": h["tong"], "ten": m["ten"], "ly_do": m["ly_do"],
                   "sid": str((m.get("mo") or {}).get("sid") or ""), "team": str((m.get("mo") or {}).get("team") or "")})
        if loai == "can_nguoi":
            m.update(ngan="can_quyet", o_dau="Cần anh/chị gỡ một bước, xong là việc tự chạy tiếp", cau_hoi=m["ly_do"], ly_do="",
                     de_y=f"Chưa bấm gì thì TISA Agent cũng tự thử lại {khi}")
            for n in m["nut"][:1]:
                n["chu"] = "Đã xong, chạy tiếp"
            continue
        m.update(ngan="cho", o_dau=f"{m['o_dau']}. Tự {'làm nốt' if loai in ('chat', 'hua') else 'chạy lại'} {khi}, lần {h['lan']} trong {h['tong']}")
        co_hen.add(m["id"])
        for n in m["nut"][:1]:
            n["chu"] = "Chạy ngay" if n["op"] == "chay" else n["chu"]
    for m in ds:
        cha = m.pop("_cha", None)
        if cha and m["ngan"] == "ket" and all(c in co_hen for c in cha):
            m.update(ngan="cho", o_dau="Chờ việc trước, việc đó đang được tự chạy lại")


def _gan_phien(ds: list) -> None:
    """Tên, kênh và bộ não của khung chat đứng sau mỗi dòng, để bấm Mở là vào đúng chỗ. Một câu hỏi cho cả bảng."""
    ids = list({(m.get("mo") or {}).get("sid") for m in ds if (m.get("mo") or {}).get("sid")})
    ten = {}
    try:
        for i in range(0, len(ids), 200):
            nhom = ids[i:i + 200]
            for r in D["sessions"]()._read(f"SELECT id, title, channel, brain, archived FROM sessions WHERE id IN ({','.join('?' for _ in nhom)})", tuple(nhom)):
                ten[str(r["id"])] = r
    except Exception as e:  # noqa: BLE001
        print(f"[giam sat] đọc tên khung chat lỗi: {type(e).__name__}: {e}", file=sys.stderr)
        return
    for m in ds:
        mo = m.get("mo") or {}
        r = ten.get(str(mo.get("sid") or ""))
        if not r:
            if mo.get("loai") == "chat":        # khung chat đã xóa: đừng để nút Mở dẫn vào chỗ trống
                m["mo"] = mo.get("lui")
            continue
        kenh = str(r["channel"] or "")
        mo.update(kenh=kenh, ten=_mot_dong(r["title"], 80))
        try:
            mo["nao"] = D["nao_ui"](str(r["brain"] or ""))
        except Exception:  # noqa: BLE001
            mo["nao"] = "brain"
        if kenh.startswith("agent:") and not m["ai"]:
            m["ai"] = _ten_cong_su(kenh[6:])


_DUNG = ("huy", "tam_dung")
_DANG_NHO: dict = {"luc": 0.0, "kq": None}


def dang_chay(moi: bool = False) -> dict:
    """Mọi việc đang chạy đúng lúc này, cho ô Đang chạy trên thanh trên cùng (dashboard/tisa-dang-chay.js). Trang hỏi vài giây một lần
    nên chỉ đọc việc đang chạy, không đọc cả bảng như `gom`."""
    with _KHOA:
        if not moi and _DANG_NHO["kq"] and time.time() - _DANG_NHO["luc"] < 2:
            return _DANG_NHO["kq"]
    now, ds, tu = time.time(), [], {}       # tu: lúc bắt đầu chạy thật (việc nằm chờ lâu không tính vào giờ chạy)
    try:
        rows = D["tasks"]().store.running_rows()
        api = D["team"]() if any(str(t.get("lane") or "") == "team" for t in rows) else None
        for t in rows:
            m = _viec_team(t, api, now) if str(t.get("lane") or "") == "team" else _viec_nen(t, [], 0, lambda _t: True, now)
            if m:
                ds.append(m)
                tu[m["id"]] = t["run_since"]
    except Exception as e:  # noqa: BLE001 - một nguồn hỏng không được làm trắng cả ô
        print(f"[giam sat] đọc việc nền đang chạy lỗi: {type(e).__name__}: {e}", file=sys.stderr)
    try:
        ds += [m for m in (_viec_dq(r, now) for r in _dq_doc()) if m and m["ngan"] == "dang_lam"]
    except Exception as e:  # noqa: BLE001
        print(f"[giam sat] đọc dự án đang chạy lỗi: {type(e).__name__}: {e}", file=sys.stderr)
    ds = _bo_trung(ds + _luot(now) + _tien_trinh(now) + _dinh_ky(now))
    _gan_phien(ds)
    ds.sort(key=lambda m: -(m["tao"] or m["luc"] or 0))
    ra = []
    for m in ds:
        nut = next((n for n in m["nut"] if n["op"] in _DUNG), None)
        ra.append({"id": m["id"], "ten": m["ten"], "loai": m["loai"], "ai": m["ai"], "nao": m["nao"], "o_dau": m["o_dau"], "tao": m["tao"] or m["luc"],
                   "tu": tu.get(m["id"]) or (0 if m["id"][:3] in ("kb:", "tm:", "dq:") else m["tao"]),
                   "de_y": m["de_y"] or (m["ly_do"] if m["ngan"] == "ket" else ""), "tien_do": m["tien_do"], "mo": m["mo"], "dung": nut["op"] if nut else ""})
    kq = {"ok": True, "luc": now, "viec": ra}
    with _KHOA:
        _DANG_NHO.update(luc=time.time(), kq=kq)
    return kq


def don_cu() -> int:
    """Cất các việc đứng yên hơn 14 ngày: việc nền vào kho lưu trữ (khôi phục được), nơi khác chỉ ẩn khỏi bảng này."""
    n = 0
    for m in [x for x in gom(True)["viec"] if x["cu"] and not x.get("an")]:
        if m["id"].startswith("kb:"):
            n += bool(D["tasks"]().store.move(m["id"][3:], "archived", "operator archive"))
        elif m["id"].startswith("so:"):
            n += bool(_sua_so(m["id"][3:], None))
        else:
            _de_sau(m, 3650)
            n += 1
    _NHO["luc"] = 0.0
    return n


def dem() -> dict:
    k = gom()["dem"]
    return {"ok": True, "can": k["can_quyet"] + k["ket"], "can_quyet": k["can_quyet"], "ket": k["ket"], "dang_lam": k["dang_lam"]}


def tim(id_: str) -> Optional[dict]:
    return next((m for m in gom(True)["viec"] if m["id"] == id_), None)


# ================================================================ thao tác của chủ trên một dòng
class Loi(ValueError):
    """Lỗi nói thẳng được với người dùng."""


def _kq(x: Any, ok: str) -> str:
    if isinstance(x, dict) and not x.get("ok"):
        raise Loi(str(x.get("error") or "Không làm được, tải lại bảng rồi thử lần nữa."))
    return ok


def _dan(chu: str, chon: str, m: dict) -> str:
    """Câu gửi đi: lựa chọn đã bấm (kèm nguyên văn) và lời dặn thêm."""
    c = next((x for x in m.get("lua_chon") or [] if x["ma"] == str(chon or "").upper()), None)
    phan = ([f"Chọn {c['ma']}: {c['chu']}"] if c else []) + ([str(chu).strip()] if str(chu or "").strip() else [])
    return "\n".join(phan)[:4000]


async def lam(id_: str, op: str, chu: str = "", chon: str = "", khoa: str = "") -> str:
    """Thực hiện một nút trên một dòng. Trả câu báo cho chủ. Mỗi nhánh gọi đúng hàm mà trang gốc của việc đó vẫn dùng."""
    m = await asyncio.to_thread(tim, id_)
    if not m:
        raise Loi("Việc này vừa đổi trạng thái hoặc không còn trên bảng. Bảng sẽ tự cập nhật.")
    loi_dan = _dan(chu, chon, m)
    if op == "de_sau":
        if m["ngan"] not in ("can_quyet", "ket", "cho"):
            raise Loi("Việc này không cần để sau.")
        await asyncio.to_thread(_de_sau, m)
        return "Đã để sang ngày mai. Việc đổi trạng thái thì tự hiện lại."
    if m["id"].startswith("so:"):
        return await _lam_so(m, op, loi_dan)
    op = "tra_loi" if op in ("chon", "dan_them", "ra_lenh") and chon and _co_nut(m, "tra_loi") else op
    if op == "chon":        # bấm A/B/C trên thẻ duyệt Team: gửi hướng đã chọn cho người xin duyệt
        op = "can_sua" if _co_nut(m, "can_sua") else "dan_them"
    if not _co_nut(m, op):
        raise Loi("Việc này vừa đổi trạng thái, nút đó không còn dùng được. Bảng sẽ tự cập nhật.")
    can = next(n for n in m["nut"] if n["op"] == op)
    if can["bat_buoc"] and not loi_dan:
        raise Loi("Gõ nội dung trước khi gửi.")
    nguon, _, ref = m["id"].partition(":")
    ham = {"kb": _lam_nen, "tm": _lam_team, "dq": _lam_dq, "ch": _lam_chat, "hw": _lam_hua, "jb": _lam_job, "lp": _lam_loop, "lc": _lam_luot,
           "rm": _lam_nhac, "wh": _lam_webhook}.get(nguon)
    if not ham:
        raise Loi("Việc này chỉ xem được trên bảng, bấm Mở để vào đúng chỗ.")
    ra = await ham(ref, op, loi_dan, m, khoa)
    await asyncio.to_thread(ttl.quen, m["id"])
    return ra


# ================================================================ tự chạy lại, không đợi chủ nhắc (luật ở tisa_tu_lam_tiep.py)
async def chay_tu(now: Optional[float] = None) -> list:
    """Cho chạy lại các việc đã tới giờ. Trả danh sách mã dòng vừa cho chạy."""
    now = now or time.time()
    if not (await asyncio.to_thread(cai_dat))["tu_lam"]:
        return []
    kq = await asyncio.to_thread(gom, True)
    an = {m["id"] for m in kq["viec"] if m.get("an")} | {str(m.get("viec") or "") for m in kq["viec"] if m.get("an")}
    ra = []
    for x in sorted(_NHO.get("tu") or [], key=lambda x: x["toi"]):
        if len(ra) >= TU_MOI_NHIP or x["toi"] > now:
            break
        if x["id"] in an or (x["sid"] and _dang_tra_loi(x["sid"])):
            continue
        await asyncio.to_thread(ttl.ghi_lan, x["khoa"], now)
        try:
            await _tu_mot(x)
            ra.append(x["id"])
            print(f"[giam sat] tự chạy lại {x['id']} lần {x['lan']}/{x['tong']}: {x['ten'][:80]}", file=sys.stderr)
        except Exception as e:  # noqa: BLE001 - một việc không chạy lại được thì lần sau thử tiếp, không chặn việc khác
            print(f"[giam sat] tự chạy lại {x['id']} lỗi: {type(e).__name__}: {e}", file=sys.stderr)
    if ra:
        _NHO["luc"] = 0.0
    return ra


async def _tu_mot(x: dict) -> None:
    nguon, _, ref = x["id"].partition(":")
    dan = ttl.loi_dan(x["ly_do"], x["lan"])
    if nguon == "kb":
        f = D["tasks"]()
        if x["loai"] == "giong" and x["sid"]:       # việc nói qua cuộc gọi chỉ hiểu được trong đúng cuộc trò chuyện đó
            await _gui_chat(x["sid"], f"Làm tiếp việc vừa bị ngắt: “{x['ten']}”. {dan}")
            await asyncio.to_thread(f.store.move, ref, "cancelled", "đã chuyển vào khung chat làm tiếp")
            return
        if not await asyncio.to_thread(f.store.self_rerun, ref, dan):
            raise Loi("việc không còn ở trạng thái bị dừng")
        f.wake()
    elif nguon == "tm":
        api = D["team"]()
        chu = dan + " Lượt nhóm thiếu công cụ thì nhờ cộng sự có công cụ đó hoặc giao thành việc nền (tisa_task); thử ít nhất hai cách rồi mới báo không làm được."

        def _do():
            r = api.runner()
            return r.answer_blocked(ref, chu, text="TISA Agent tự cho làm lại bước vừa dừng.", client_msg_id=f"tu:{ref}:{x['lan']}:{int(x['toi'])}") is not None or r.unblock(ref, "retry")
        if not await api.io(_do):
            raise Loi("việc Team không còn ở trạng thái bị dừng")
        api.kick()
        await asyncio.to_thread(api.runner()._state, x["team"])
    elif nguon == "dq":
        await asyncio.to_thread(_nut_dq, ref, "chay", "")
    elif nguon == "ch":
        await _lam_chat(ref, "lam_tiep", "", {}, "")
    elif nguon == "hw":
        await _lam_hua(ref, "lam_luon", "", {}, "")


def _co_nut(m: dict, op: str) -> bool:
    return any(n["op"] == op for n in m.get("nut") or [])


async def _lam_nen(tid, op, chu, m, khoa) -> str:
    f = D["tasks"]()
    if op == "tra_loi":
        return _kq(await f.answer(tid, chu), "Đã gửi câu trả lời, việc chạy tiếp ngay.")
    if op == "dan_them":
        return _kq(await f.followup(tid, chu), "Đã gửi lệnh vào đúng việc này.")
    if op == "sua_lai":
        return _kq(await f.resolve_acceptance(tid, "fix", note=chu), "Đã cho sửa lại, việc chạy tiếp ngay.")
    if op == "chap_nhan":
        return _kq(await f.resolve_acceptance(tid, "accept"), "Đã nhận kết quả này.")
    if op == "huy":
        t = await asyncio.to_thread(f.store.get_task, tid) or {}
        if t.get("status") == "running" and str(t.get("created_by") or "").startswith("voice") and D.get("dung_giong"):
            if D["dung_giong"](_sid(t.get("chat_id")), tid):         # việc giao bằng giọng chạy ngoài hàng việc nền, tự đóng thẻ của nó khi dừng
                return "Đã dừng việc."
        return _kq(await f.cancel(tid), "Đã hủy việc.")
    if op == "cap_quyen":
        if not await asyncio.to_thread(f.store.grant_full, tid):
            raise Loi("Không cấp quyền được cho việc đang chạy.")
    elif op == "duyet":
        if not await asyncio.to_thread(f.store.move, tid, "done", "operator approve"):
            raise Loi("Không duyệt được việc đang chạy.")
        t = await asyncio.to_thread(f.store.get_task, tid) or {}
        await asyncio.to_thread(f.store.promote_dependencies, str(t.get("brain_root") or ""))
    elif op == "chay":
        if not await asyncio.to_thread(f.store.owner_run, tid, "bấm Chạy trên bảng Giám sát"):
            raise Loi("Việc đang chạy rồi.")
    t = await asyncio.to_thread(f.store.get_task, tid) or {}
    await f._asnapshot(str(t.get("brain_root") or ""))
    f.wake()
    return {"cap_quyen": "Đã cho phép, việc chạy tiếp ngay.", "duyet": "Đã duyệt.", "chay": "Đã cho chạy."}.get(op, "Đã xong.")


async def _lam_team(tid, op, chu, m, khoa) -> str:
    api = D["team"]()
    team_id = str((m.get("mo") or {}).get("team") or "")
    khoa = khoa or uuid.uuid4().hex

    def _do():
        r = api.runner()
        if op in ("duyet", "can_sua", "tu_choi"):
            q = {"duyet": "approve", "can_sua": "changes", "tu_choi": "reject"}[op]
            out = r.decide_approval(team_id, m.get("the") or "", q, note=chu[:2000], decision_key="gs:" + khoa, expected_rev=m.get("ban"), by="owner")
            if not out.get("ok"):
                raise Loi({"already_decided": "Yêu cầu này đã được quyết ở nơi khác.", "stale": "Việc vừa được sửa, xem lại thẻ mới nhất.",
                           "job_ended": "Việc đã kết thúc."}.get(str(out.get("error")), "Không gửi được quyết định, mở Team để xem."))
            return {"approve": "Đã duyệt, Team làm tiếp.", "changes": "Đã gửi điều cần sửa cho Team.", "reject": "Đã báo không làm."}[q]
        if op in ("nghiem_thu", "nghiem_thu_sua"):
            b = (m.get("ban") or []) + [None] * 4
            out = r.decide_acceptance(team_id, tid, "accept" if op == "nghiem_thu" else "reject", note=chu[:2000], revision=b[0], round_=b[1],
                                      contract_version=b[2], output_manifest_hash=b[3], decision_key="gs:" + khoa)
            if not out.get("ok"):
                raise Loi("Không nghiệm thu được từ đây, mở Team để xem thẻ nghiệm thu mới nhất.")
            return "Đã nhận kết quả." if op == "nghiem_thu" else "Đã gửi điều cần sửa."
        if op == "chay":
            if not r.unblock(tid, "retry"):
                raise Loi("Việc không còn ở trạng thái bị dừng.")
            return "Đã cho làm lại bước này."
        if op == "tra_loi":
            if r.answer_blocked(tid, chu, client_msg_id="gs:" + khoa) is None:
                raise Loi("Việc này không còn chờ câu trả lời.")
            return "Đã gửi, Team làm tiếp với câu trả lời này."
        if op == "dan_them":
            with r.accept_lock:
                rev = D["tasks"]().store.team_amend(tid, chu)
                if rev is None:
                    raise Loi("Việc đã kết thúc.")
                r.on_job_amended(tid)
            return "Đã thêm yêu cầu vào đúng việc này của Team."
        if op == "huy":
            if r.cancel_job(tid, reason="chủ hủy trên bảng Giám sát", owner_cancel=True) is None:
                raise Loi("Việc đã kết thúc.")
            return "Đã hủy việc."
        raise Loi("Nút này chưa dùng được cho Team.")
    out = await api.io(_do)
    api.kick()
    await asyncio.to_thread(api.runner()._state, team_id)
    return out


def _nut_dq(vid: str, op: str, chu: str) -> str:
    """Duyệt / dặn / cho làm tiếp một việc Giao dự án, ghi đúng như trang Giao dự án ghi (board.html approveParts, send)."""
    from tisa_quang_cao_giao_viec import _bang
    r = next((x for x in _dq_doc() if x["id"] == vid), None)
    if not r:
        raise Loi("Việc này không còn trên bảng Giao dự án.")
    now = time.strftime("%Y-%m-%dT%H:%M:%S.000Z", time.gmtime())
    plan, dg = [dict(p) for p in r.get("plan") or [] if isinstance(p, dict)], "/api/db/results/" + vid

    def tin(text, kind):
        _bang("POST", "/api/db/messages", {"jobId": vid, "part": 0, "to": "tam", "from": "chu", "kind": kind, "status": "moi", "text": text[:4000], "created": now})
    if op == "duyet":
        ns = [p.get("n") for p in plan if p.get("state") == "duyet"]
        for p in plan:
            if p.get("state") == "duyet":
                p.update(state="done", approved=True, approvedAt=now)
        do_ai = r.get("mode") == "claude" or bool(r.get("tisa"))
        upd = {"plan": plan, "status": "da-duyet" if do_ai else "xong", "updated": now}
        if do_ai:
            upd["approvedNow"] = ns or [p.get("n") for p in plan]
        _bang("PATCH", dg, upd)
        return "Đã duyệt. Đội làm bước tiếp theo."
    if op == "tam_dung":        # đúng như nút Tạm dừng của trang Giao dự án
        _bang("PATCH", dg, {"status": "dung", "pausedFrom": r.get("status"), "paused": now, "updated": now})
        return "Đã dừng việc. Bấm Cho làm tiếp khi cần đội làm nốt."
    if op == "ket_thuc":
        for p in plan:
            if p.get("state") not in ("done", "given", "duyet", "owner"):
                p.update(state="skip", note="Kết thúc trên bảng Giám sát")
        _bang("PATCH", dg, {"status": "xong", "plan": plan, "ket": None, "finished": now, "updated": now})
        return "Đã kết thúc việc."
    if op == "chay":
        _bang("PATCH", dg, {"status": "dang-chay", "paused": "", "ket": None, "updated": now})
        tin("Cho làm tiếp việc này. Em đọc lại việc, làm tiếp đúng các phần chưa xong, làm thật tới khi xong, báo tiến độ từng phần lên bảng. "
            "Phần nào không làm được thì báo lỗi kèm lý do rõ ràng.", "lam-giup")
        return "Đã cho đội làm tiếp."
    if op == "dan_them":
        cho = [p for p in plan if p.get("state") == "duyet"]
        if r.get("status") == "cho-duyet" and cho:      # góp ý trên việc chờ duyệt: đúng như nút Cần sửa của trang Giao dự án
            for p in cho:
                p.update(state="sua", note=chu[:2000], approved=False, noteAt=now)
            _bang("PATCH", dg, {"plan": plan, "status": "can-sua", "updated": now})
        elif r.get("status") in ("cho-duyet", "xong", "dung"):
            _bang("PATCH", dg, {"status": "dang-chay", "paused": "", "ket": None, "updated": now})
        tin(chu, "lam-giup")
        return "Đã gửi lệnh vào đúng việc này."
    raise Loi("Nút này chưa dùng được cho Giao dự án.")


async def _lam_dq(vid, op, chu, m, khoa) -> str:
    try:
        ra = await asyncio.to_thread(_nut_dq, vid, op, chu)
        if op in ("tam_dung", "ket_thuc"):      # ngắt cả lượt AI đang làm việc này, không đợi nó tự đọc trạng thái ở phần kế
            ww = sys.modules.get("webhook_worker")
            for eid, v in list(ww.AI_DANG.items()) if ww else []:
                if v.get("job_id") == vid:
                    ww.dung_ai(eid)
        return ra
    except Loi:
        raise
    except ValueError as e:
        raise Loi(str(e)) from None


async def _gui_chat(sid: str, text: str) -> None:
    """Mở một lượt mới trong ĐÚNG khung chat đó, y như chủ gõ vào khung chat đó rồi bấm gửi."""
    s = await asyncio.to_thread(D["sessions"]().get_session, sid)
    if not s:
        raise Loi("Khung chat này không còn.")
    if not await D["mo_luot"](sid, text, str(s.get("brain") or "")):
        raise Loi("Chưa mở được lượt mới, tải lại trang rồi bấm lại.")


async def _lam_chat(sid, op, chu, m, khoa) -> str:
    if op == "bo":
        await asyncio.to_thread(_de_sau, m, 3650)
        return "Đã bỏ qua."
    text = chu if op == "dan_them" else "Làm tiếp yêu cầu gần nhất ở trên: lượt trước bị ngắt nên chưa trả lời. Phần nào làm xong rồi thì giữ, làm nốt phần còn lại rồi báo kết quả."
    await _gui_chat(sid, text)
    return "Đã gửi vào đúng khung chat, đang làm."


LENH_HUA = ("Làm luôn việc em vừa hẹn báo lại, làm thật tới kết quả cuối rồi báo ngay tại đây. Việc dài thì giao thành việc nền (tisa_task) để có "
            "kết quả tự về. Còn thiếu điều chỉ người giao việc mới biết thì hỏi đúng một câu, đừng hẹn suông.")
LENH_NGAT = ("Lượt trước bị ngắt vì máy khởi động lại, sau khi đã làm một số thao tác thật ra ngoài. Trước hết kiểm tra tận nơi xem thao tác nào đã xong "
             "(đọc lại chỗ đã gửi, đã đăng, đã tạo). Giữ phần đã xong, chỉ làm nốt phần còn thiếu của yêu cầu gần nhất. Thao tác nào không xác minh được "
             "đã tới nơi hay chưa thì hỏi một câu, KHÔNG làm lại.")


async def _lam_hua(hid, op, chu, m, khoa) -> str:
    d = await asyncio.to_thread(_doc)
    x = next((h for h in d.get("hua") or [] if h.get("id") == hid), None)
    if not x:
        raise Loi("Dòng này không còn.")
    ra = "Đã bỏ khỏi bảng."
    if op != "bo":
        sid = _sid(x.get("chat_id"))
        lenh = chu or (LENH_NGAT if x.get("loai") == "ngat" else LENH_HUA)
        if sid:
            await _gui_chat(sid, lenh)
            ra = "Đã cho làm ngay trong đúng khung chat đó."
        else:
            f = D["tasks"]()
            await asyncio.to_thread(f.enqueue, x.get("nao") or "brain", _mot_dong(x.get("ten"), 110) or "Việc đã hẹn trong chat",
                                    f"Chủ đã nhờ: {x.get('loi') or x.get('ten')}\n\nAI đã hẹn: {x.get('cau')}\nLệnh của chủ bây giờ: {lenh}", "auto", 1, None, False,
                                    "owner", str(x.get("chat_id") or ""))
            f.wake()
            ra = "Đã giao thành việc nền, đang chạy."
    await asyncio.to_thread(_dong_hua, hid)
    return ra


def _dong_hua(hid: str) -> None:
    with _KHOA:
        d = _doc()
        for x in d.get("hua") or []:
            if x.get("id") == hid:
                x["dong"] = time.time()
        _ghi(d)


async def _lam_job(jid, op, chu, m, khoa) -> str:
    import tien_trinh_nen
    if await asyncio.to_thread(tien_trinh_nen.huy, jid) is None:
        raise Loi("Lệnh này đã kết thúc.")
    return "Đã dừng lệnh."


async def _lam_luot(cid, op, chu, m, khoa) -> str:
    if not await D["dung_chat"](_sid(cid)):
        raise Loi("Việc này vừa xong, không còn gì để dừng.")
    return "Đã dừng việc. Phần đã xong vẫn giữ nguyên."


async def _lam_nhac(ref, op, chu, m, khoa) -> str:
    return _kq(await asyncio.to_thread(D["reminders"]().stop, ref.rpartition("|")[2]), "Đã dừng lượt đang chạy, lịch vẫn giữ nguyên.")


async def _lam_webhook(eid, op, chu, m, khoa) -> str:
    ww = sys.modules.get("webhook_worker")
    if not ww or not ww.dung_ai(eid):
        raise Loi("Việc này vừa xong, không còn gì để dừng.")
    return "Đã dừng việc."


async def _lam_loop(ref, op, chu, m, khoa) -> str:
    root, _, slug = ref.rpartition("|")
    lf = D["loops"]()
    if op == "huy":
        import claude_cli
        await asyncio.to_thread(claude_cli.cancel_all, "loop")
        return "Đã dừng lượt đang chạy, lịch vẫn giữ nguyên."
    lp = await asyncio.to_thread(lf.get_loop, root, slug)
    if not lp:
        raise Loi("Việc định kỳ này không còn.")
    if lp.get("enabled"):       # tự tạm dừng: công tắc vẫn bật, gỡ dấu tạm dừng là chạy lại
        await asyncio.to_thread(lambda: lf._update_state(root, slug, auto_paused_reason="", fail_streak=0))
    else:
        await asyncio.to_thread(lf.toggle, root, slug)
    return "Đã bật chạy lại."


def _de_sau(m: dict, ngay: float = 1) -> None:
    with _KHOA:
        d = _doc()
        an = {k: v for k, v in (d.get("an") or {}).items() if float(v.get("den") or 0) > time.time()}
        den = time.time() + ngay * NGAY
        if ngay == 1:       # "để mai" là sáng mai, không phải đúng 24 giờ nữa
            t = time.localtime(time.time() + NGAY)
            den = time.mktime((t.tm_year, t.tm_mon, t.tm_mday, 7, 0, 0, 0, 0, -1))
        an[m["id"]] = {"den": den, "luc": m["luc"]}
        d["an"] = an
        _ghi(d)


# ---------------------------------------------------------------- dòng sổ việc
async def _lam_so(m: dict, op: str, chu: str) -> str:
    sid = m["id"][3:]
    if op in ("xong", "bo"):
        await asyncio.to_thread(_sua_so, sid, {"trang_thai": "xong"} if op == "xong" else None)
        return "Đã đánh dấu xong." if op == "xong" else "Đã bỏ khỏi bảng."
    v = m.get("viec")
    if v:       # đã có việc thật đứng sau: lệnh đi vào đúng việc đó
        t = await asyncio.to_thread(tim_goc, v)
        if t and (_co_nut(t, op) or op in ("chon", "ra_lenh", "dan_them")):
            if op in ("chon", "ra_lenh", "dan_them"):
                op = next((o for o in ("tra_loi", "can_sua", "dan_them") if _co_nut(t, o)), op)
            nut = next((n for n in t["nut"] if n["op"] == op), None)
            if nut:
                if nut["bat_buoc"] and not chu:
                    raise Loi("Gõ nội dung trước khi gửi.")
                nguon, _, ref = t["id"].partition(":")
                return await (_lam_nen if nguon == "kb" else _lam_team)(ref, op, chu, t, "")
    if op not in ("ra_lenh", "chon", "dan_them"):
        raise Loi("Việc này vừa đổi trạng thái, nút đó không còn dùng được.")
    if not chu:
        raise Loi("Chọn một hướng hoặc gõ lệnh trước khi gửi.")
    x = next((s for s in (await asyncio.to_thread(_doc)).get("so") or [] if s["id"] == sid), None)
    if not x:
        raise Loi("Dòng này không còn trên sổ.")
    lk = "\n".join(f"- {k.get('ten')}: {k.get('duong')}" for k in x.get("lien_ket") or [])
    chon = "\n".join(f"{c['ma']}. {c['chu']}" for c in x.get("lua_chon") or [])
    yeu_cau = "\n\n".join(p for p in (
        f"Việc trong sổ của chủ: {x.get('ten')}", f"Đang ở đâu: {x.get('o_dau')}" if x.get("o_dau") else "",
        f"Câu hỏi đã đưa chủ: {x.get('cau_hoi')}" if x.get("cau_hoi") else "", ("Các hướng đã đưa ra:\n" + chon) if chon else "",
        ("Tệp và liên kết của việc:\n" + lk) if lk else "", ("Ghi chú: " + x["ghi_chu"]) if x.get("ghi_chu") else "",
        "LỆNH CỦA CHỦ: " + chu, "Chỉ làm đúng việc này, không đụng việc khác trong sổ. Đọc tệp liên kết trước khi làm. Làm thật tới kết quả rồi báo ngắn gọn.") if p)
    f = D["tasks"]()
    tid = await asyncio.to_thread(lambda: f.enqueue(x.get("nao") or "brain", _mot_dong(x.get("ten"), 110), yeu_cau, "auto", 1, None, False, "owner",
                                                    str(x.get("chat_id") or ""), "auto", str(x.get("muc_quyen") or "auto"), f"so:{sid}:{uuid.uuid4().hex[:8]}", dedupe_title=False))
    await asyncio.to_thread(_sua_so, sid, {"viec_nen": tid, "trang_thai": "dang_lam", "cau_hoi": "", "lua_chon": [], "lenh": chu[:1000]})
    f.wake()
    return "Đã giao riêng cho đúng việc này, đang chạy."


def tim_goc(id_: str) -> Optional[dict]:
    """Dòng gốc của một việc thật khi nó đang được gộp vào một dòng sổ (nên không đứng riêng trên bảng)."""
    now = time.time()
    store = D["tasks"]().store
    t = store.get_task(id_[3:])
    if not t:
        return None
    if str(t.get("lane") or "") == "team":
        return _viec_team(t, D["team"](), now)
    return _viec_nen(t, [{"id": i, "title": i, "status": str((store.get_task(i) or {}).get("status") or "missing")} for i in t.get("deps") or []], 0,
                     lambda x: store.will_run(str(x["id"])), now)


def _sua_so(sid: str, doi: Optional[dict]) -> bool:
    with _KHOA:
        d = _doc()
        ds = d.get("so") or []
        x = next((s for s in ds if s["id"] == sid), None)
        if not x:
            return False
        if doi is None:
            ds.remove(x)
        else:
            x.update(doi, luc=time.time())
        d["so"] = ds
        _ghi(d)
        return True


# ================================================================ công cụ hub cho trợ lý
MO_TA = (
    "Sổ việc trên bảng Giám sát (menu Việc, mục Giám sát, /tisa-giam-sat/), nơi chủ thấy hết mọi việc đang ở đâu và duyệt, chọn A/B/C, ra lệnh ngay trên từng "
    "dòng. Dùng khi chủ muốn bảng theo dõi / danh sách việc / hỏi việc nào tới đâu, việc nào đang chờ chủ quyết. KHÔNG tự dựng trang HTML theo dõi rồi bắt "
    "chủ chép dán lệnh vào chat. op=ghi: thêm hoặc sửa các dòng trong `viec` (mỗi dòng: ten, ai, o_dau = đang ở đâu, trang_thai = cho_sep|dang_lam|ket|cho|xong, "
    "cau_hoi, lua_chon = 2-3 hướng [{ma:\"A\",chu:\"...\"}] với hướng khuyên dùng đứng đầu, lien_ket = [{ten,duong}] tới tệp hoặc trang đã làm, viec_nen = mã việc nền "
    "hay mã việc Team nếu đã giao, ghi_chu); dòng có `id` là sửa dòng cũ. op=xem: đọc toàn cảnh mọi việc của máy này (việc nền, Team, Giao dự án, khung chat dở, lời hứa "
    "chưa thành việc). op=xong / op=bo: đóng dòng theo id. Khi chủ bấm chọn hay ra lệnh trên một dòng, TISA Agent tự mở MỘT việc nền riêng cho đúng dòng đó."
)


def _lua_chon_vao(v) -> list:
    ra = []
    for i, c in enumerate(v if isinstance(v, list) else []):
        if isinstance(c, dict):
            chu = str(c.get("chu") or c.get("ten") or c.get("text") or "").strip()
        else:
            chu = re.sub(r"^\s*[A-Ea-e1-5]\s*[.):]\s*", "", str(c or "")).strip()
        if chu:
            ra.append({"ma": "ABCDE"[len(ra)], "chu": chu[:220], "khuyen": bool(isinstance(c, dict) and c.get("khuyen")) or bool(re.search(r"khuyên|đề xuất", chu, re.I))})
        if len(ra) == 5:
            break
    return ra


def _lien_ket_vao(v) -> list:
    ra = []
    for c in (v if isinstance(v, list) else [])[:8]:
        duong = str((c.get("duong") or c.get("url") or c.get("path") or "") if isinstance(c, dict) else c or "").strip()
        if duong and not re.match(r"\s*(javascript|data|vbscript):", duong, re.I):
            ra.append({"ten": _mot_dong((c.get("ten") or c.get("title") or "") if isinstance(c, dict) else "", 80) or os.path.basename(duong.rstrip("/")) or duong[:60], "duong": duong[:600]})
    return ra


def ghi_so(viec: list, vault_root: str = "", chat_id: str = "") -> dict:
    them, sua, loi = [], [], []
    with _KHOA:
        d = _doc()
        ds = d.get("so") or []
        for v in viec[:60]:
            if not isinstance(v, dict):
                continue
            ten = _mot_dong(v.get("ten") or v.get("title"), 160)
            x = next((s for s in ds if s["id"] == str(v.get("id") or "")), None) or \
                next((s for s in ds if ten and s.get("ten", "").casefold() == ten.casefold() and s.get("nao") == vault_root and s.get("trang_thai") != "xong"), None)
            if not x and not ten:
                loi.append("một dòng thiếu ten")
                continue
            moi = x is None
            if moi:
                x = {"id": uuid.uuid4().hex[:8], "nao": vault_root, "chat_id": chat_id, "tao": time.time(), "trang_thai": "cho"}
                ds.append(x)
            if ten:
                x["ten"] = ten
            for k, n in (("ai", 80), ("o_dau", 400), ("cau_hoi", 2000), ("ghi_chu", 2000), ("viec_nen", 60)):
                if v.get(k) is not None:
                    x[k] = str(v[k]).strip()[:n]
            if v.get("lua_chon") is not None:
                x["lua_chon"] = _lua_chon_vao(v["lua_chon"])
            if v.get("lien_ket") is not None:
                x["lien_ket"] = _lien_ket_vao(v["lien_ket"])
            tt = str(v.get("trang_thai") or "")
            if tt in _MO_TA_TT:
                x["trang_thai"] = tt
            elif x.get("lua_chon") or x.get("cau_hoi"):
                x["trang_thai"] = "cho_sep"
            x["luc"] = time.time()
            (them if moi else sua).append(x)
        d["so"] = ds[-300:]
        _ghi(d)
    return {"ok": True, "them": len(them), "sua": len(sua), "viec": [{"id": x["id"], "ten": x["ten"], "trang_thai": x["trang_thai"]} for x in them + sua], "loi": loi}


def _xem_cho_ai(vault_root: str, tat_ca: bool = True) -> str:
    g = gom(True)
    ten = {"can_quyet": "CẦN CHỦ QUYẾT", "ket": "ĐANG KẸT", "dang_lam": "ĐANG LÀM", "cho": "ĐANG CHỜ", "xong": "XONG 3 NGÀY QUA"}
    ra = [f"Bảng Giám sát lúc {time.strftime('%H:%M %d/%m')} (chủ xem và bấm ở menu Việc, mục Giám sát, {TRANG}):"]
    for k, nhan in ten.items():
        ds = [m for m in g["viec"] if m["ngan"] == k and not m["cu"]]
        if not ds:
            continue
        ra.append(f"\n{nhan} ({len(ds)}):")
        for m in ds[:12]:
            ra.append(f"- [{m['id']}] {m['ten']} · {m['loai']} · {m['nao']} · {m['o_dau']}" + (f" · {m['ly_do'][:160]}" if m["ly_do"] else "") +
                      (f" · hỏi: {m['cau_hoi'][:200]}" if m["cau_hoi"] else ""))
        if len(ds) > 12:
            ra.append(f"  ... và {len(ds) - 12} việc nữa")
    cu = len([m for m in g["viec"] if m["cu"]])
    if cu:
        ra.append(f"\nNgoài ra có {cu} việc đứng yên hơn 14 ngày (mục Việc cũ trên bảng).")
    ra.append("\nKể lại cho chủ bằng lời thường, nêu việc cần quyết và việc kẹt trước. Mã trong ngoặc vuông là để gọi công cụ, không đọc cho chủ.")
    return "\n".join(ra)


def dang_ky_hub(add, vault_root=None) -> None:
    root = str(vault_root or "")

    async def _chay(args):
        a = args or {}
        op = str(a.get("op") or "xem").strip().lower()
        if op == "xem":
            return await asyncio.to_thread(_xem_cho_ai, root)
        if op == "ghi":
            ds = a.get("viec")
            ds = [ds] if isinstance(ds, dict) else ds
            if not isinstance(ds, list) or not ds:
                return "ERROR: op=ghi cần `viec` là danh sách các dòng, mỗi dòng ít nhất có ten và o_dau."
            chat = ""
            try:
                import luot_dang_chay
                chat = luot_dang_chay.doan_chat_id(root) or ""
            except Exception:  # noqa: BLE001
                pass
            kq = await asyncio.to_thread(ghi_so, ds, root, chat)
            return json.dumps(dict(kq, cho_chu_xem=f"Đã có trên bảng Giám sát (menu Việc, mục Giám sát, {TRANG}). Chủ bấm chọn hướng hoặc gõ lệnh ngay trên từng dòng, "
                                                   "mỗi dòng tự thành một việc nền riêng; không cần chép dán gì vào chat."), ensure_ascii=False)
        if op in ("xong", "bo"):
            ids = a.get("id")
            ids = ids if isinstance(ids, list) else [ids]
            n = 0
            for i in ids:
                n += bool(await asyncio.to_thread(_sua_so, str(i or "").replace("so:", ""), {"trang_thai": "xong"} if op == "xong" else None))
            return f"Đã {'đánh dấu xong' if op == 'xong' else 'bỏ'} {n} dòng." if n else "ERROR: không thấy dòng nào có id đó trong sổ (op=xem để lấy id dạng so:...)."
        return "ERROR: op phải là ghi, xem, xong hoặc bo."

    add("tisa_so_viec", MO_TA, {
        "op": {"type": "string", "description": "ghi | xem | xong | bo"},
        "viec": {"type": "array", "items": {"type": "object"}, "description": "op=ghi: các dòng {id?, ten, ai, o_dau, trang_thai, cau_hoi, lua_chon, lien_ket, viec_nen, ghi_chu}"},
        "id": {"type": "array", "items": {"type": "string"}, "description": "op=xong, bo: mã dòng"},
    }, ["op"], _chay, effect="write")


# ================================================================ vòng canh: không để việc kẹt trôi qua trong im lặng
def _cau_nhac(ds: list, tieu_de: str) -> str:
    dong = [tieu_de, ""]
    for ngan, nhan in (("can_quyet", "Chờ anh/chị quyết"), ("ket", "Đang kẹt")):
        nhom = [m for m in ds if m["ngan"] == ngan]
        if nhom:
            dong.append(f"{nhan} ({len(nhom)}):")
            dong += [f"- {m['ten'][:90]}: {m['o_dau']}" for m in nhom[:6]]
            if len(nhom) > 6:
                dong.append(f"- và {len(nhom) - 6} việc nữa")
            dong.append("")
    dong.append("Vào menu Việc, mục Giám sát để duyệt, chọn hướng hoặc ra lệnh ngay trên từng dòng.")
    return "\n".join(dong)


def can_nhac(now: Optional[float] = None, viec: Optional[list] = None) -> Optional[dict]:
    """Có tin nào phải gửi lúc này không. Trả {text, dedup, title} hoặc None, và ghi sổ đã nhắc. Tách khỏi vòng lặp để thử được."""
    now = now or time.time()
    t = time.localtime(now)
    with _KHOA:
        d = _doc()
        cd = {**CAI_DAT, **(d.get("cai_dat") or {})}
        if not cd["nhac"]:
            return None
        ds = [m for m in (viec if viec is not None else gom(True)["viec"]) if m["ngan"] in ("can_quyet", "ket") and not m.get("cu") and not m.get("an")]
        n = d.setdefault("nhac", {})
        if "da_bao" not in n:        # lần đầu có bảng: việc đang tồn đợi tới giờ nhắc, không dồn một loạt ngay lúc cập nhật xong
            n.update(da_bao={m["id"]: m["luc"] for m in ds}, luc=0)
            _ghi(d)
            return None
        da = n["da_bao"]
        ngay, phut = time.strftime("%Y-%m-%d", t), t.tm_hour * 60 + t.tm_min
        da_nhac = n.get("moc") if n.get("ngay") == ngay else []
        for g in cd["gio_nhac"]:
            h, p = (int(x) for x in g.split(":"))
            if g not in da_nhac and h * 60 + p <= phut < h * 60 + p + 120:
                n.update(ngay=ngay, moc=(da_nhac or []) + [g])
                if ds:
                    n.update(da_bao={m["id"]: m["luc"] for m in ds}, luc=now)
                    _ghi(d)
                    return {"text": _cau_nhac(ds, f"📋 Còn {len(ds)} việc chưa đi tiếp được."), "title": f"{len(ds)} việc đang chờ hoặc kẹt", "dedup": f"giam-sat:{ngay}:{g}"}
                _ghi(d)
                return None
        # Việc MỚI kẹt: việc xin duyệt và câu hỏi đã có tin riêng của nó, ở đây chỉ bù phần trước nay báo lặng hoặc không báo.
        moi = [m for m in ds if m["ngan"] == "ket" and m["id"] not in da and now - m["luc"] > 3 * PHUT]
        if cd["bao_ket_ngay"] and moi and 7 <= t.tm_hour < 22 and now - float(n.get("luc") or 0) > GIO:
            n.update(da_bao={**{k: v for k, v in da.items() if k in {m["id"] for m in ds}}, **{m["id"]: m["luc"] for m in moi}}, luc=now)
            _ghi(d)
            return {"text": _cau_nhac(moi, f"⚠ {len(moi)} việc vừa bị kẹt." if len(moi) > 1 else "⚠ Một việc vừa bị kẹt."),
                    "title": f"{len(moi)} việc vừa bị kẹt", "dedup": f"giam-sat:{int(now)}"}
        return None


async def vong_canh() -> None:
    try:
        n = await asyncio.to_thread(D["tasks"]().store.close_owner_stopped)
        if n:
            print(f"[giam sat] đóng {n} việc nói bằng giọng mà chủ đã bảo dừng", file=sys.stderr)
    except Exception as e:  # noqa: BLE001
        print(f"[giam sat] đóng việc chủ đã bảo dừng lỗi: {type(e).__name__}: {e}", file=sys.stderr)
    await asyncio.sleep(90)
    nhip = 0
    while True:
        try:
            await chay_tu()
        except Exception as e:  # noqa: BLE001
            print(f"[giam sat] tự chạy lại lỗi: {type(e).__name__}: {e}", file=sys.stderr)
        try:
            tin = await asyncio.to_thread(can_nhac) if nhip % 5 == 0 else None
            if tin:
                await D["bao"](tin["text"], tin["title"], tin["dedup"])
        except Exception as e:  # noqa: BLE001
            print(f"[giam sat] vòng canh lỗi: {type(e).__name__}: {e}", file=sys.stderr)
        nhip += 1
        await asyncio.sleep(60)


# ================================================================ trang /tisa-giam-sat/
def gan(app, **nguon) -> None:
    """`nguon`: tasks, team, sessions, loops, reminders, brains (hàm không tham số), ten_cong_su(slug), nao_ui(khoá bộ não), chat_dang_chay(sid), mo_luot(sid, text, brain), bao(text, title, dedup)."""
    from fastapi import Request
    from fastapi.responses import HTMLResponse, JSONResponse
    globals()["Request"] = Request      # `from __future__ import annotations`: FastAPI đọc tên kiểu ở mức mô-đun
    D.update(nguon)

    @app.get(TRANG)
    async def _trang():
        try:
            return HTMLResponse((ROOT / "dashboard" / "tisa-giam-sat.html").read_text(encoding="utf-8"), headers={"cache-control": "no-cache"})
        except OSError:
            return HTMLResponse("Thiếu trang Giám sát", status_code=500)

    @app.get(TRANG + "api/tat-ca")
    async def _tc():
        return JSONResponse(await asyncio.to_thread(gom))

    @app.get(TRANG + "api/dang-chay")
    async def _dc_ngay():
        return JSONResponse(await asyncio.to_thread(dang_chay))

    @app.get(TRANG + "api/dem")
    async def _dem():
        return JSONResponse(await asyncio.to_thread(dem))

    @app.middleware("http")
    async def _chi_tu_trang(request: Request, call_next):
        # Nút duyệt chỉ nhận lời gọi từ trang trong trình duyệt (Origin trùng máy chủ), như trang Dọn dẹp: lệnh curl hay script
        # của AI không tự bấm duyệt thay chủ được.
        if request.method == "POST" and request.scope.get("path", "").startswith(TRANG + "api/"):
            o, h, hop = request.headers.get("origin") or "", request.headers.get("host") or "", False
            if o and o != "null":
                try:
                    import web_security as _ws
                    hop = _ws.host_only(o) == _ws.host_only(h) or _ws.host_only(o) in _ws.allowed_web_hosts()
                except Exception:  # noqa: BLE001
                    hop = o.split("://", 1)[-1].rstrip("/") == h
            if not hop:
                return JSONResponse({"ok": False, "loi": "Chỉ bấm được từ trang Giám sát trong trình duyệt."}, status_code=403)
        return await call_next(request)

    async def body(request) -> dict:
        try:
            b = await request.json()
            return b if isinstance(b, dict) else {}
        except Exception:  # noqa: BLE001
            return {}

    @app.post(TRANG + "api/lam")
    async def _lam(request: Request):
        b = await body(request)
        try:
            bao = await lam(str(b.get("id") or ""), str(b.get("op") or ""), str(b.get("chu") or "")[:4000], str(b.get("chon") or "")[:2], str(b.get("khoa") or "")[:60])
            _NHO["luc"] = _DANG_NHO["luc"] = 0.0
            return JSONResponse({"ok": True, "bao": bao})
        except Loi as e:
            return JSONResponse({"ok": False, "loi": str(e)})
        except Exception as e:  # noqa: BLE001
            print(f"[giam sat] {b.get('op')} {b.get('id')}: {type(e).__name__}: {e}", file=sys.stderr)
            return JSONResponse({"ok": False, "loi": "Chưa làm được, thử lại sau vài giây. Vẫn lỗi thì bấm Mở để làm ở trang gốc."})

    @app.post(TRANG + "api/don-cu")
    async def _dc(request: Request):
        try:
            n = await asyncio.to_thread(don_cu)
            return JSONResponse({"ok": True, "bao": f"Đã cất {n} việc cũ."})
        except Exception as e:  # noqa: BLE001
            print(f"[giam sat] dọn việc cũ: {type(e).__name__}: {e}", file=sys.stderr)
            return JSONResponse({"ok": False, "loi": "Chưa dọn được, thử lại sau vài giây."})

    @app.post(TRANG + "api/cai-dat")
    async def _cd(request: Request):
        return JSONResponse({"ok": True, "cai_dat": await asyncio.to_thread(dat_cai_dat, await body(request))})

    @app.on_event("startup")
    async def _bat():
        if not ttl.nhip_nen_chay() or os.environ.get("TISA_BO_QUA_GIAM_SAT") == "1":
            return
        asyncio.get_running_loop().create_task(vong_canh())
