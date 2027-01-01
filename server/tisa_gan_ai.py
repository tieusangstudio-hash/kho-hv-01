"""tisa_gan_ai.py - Gắn AI cho VPS: đăng nhập gói đang trả tiền (V6.19) hoặc dán khóa API (V6.08).

Chủ: "claude gắn vô VPS hay ChatGPT gắn vô sẽ gắn như thế nào để TISA Agent hoạt động trên VPS".

Hai cách, chủ chọn (31/12/2026: "phải cho người ta đăng nhập cái gói người ta mua nữa, chứ API thì tốn tiền dữ lắm"):
  - Gói tháng, đăng nhập ngay trên VPS của học viên bằng đúng công cụ của hãng:
      Claude: `claude auth login` của Claude Code nguyên bản. Claude Code tự giữ phiên, TISA Agent không đọc, không chép sang máy khác, không gửi lên tisaagent.com.
      ChatGPT: mã thiết bị của Codex (learn.chatgpt.com/docs/auth), như thẻ ChatGPT ở trang Models.
      Gemini: Google không cho phần mềm khác dùng gói AI Pro/Ultra (antigravity.google/docs/faq), nên chỉ có khóa API.
    Gói tháng tính cho việc dùng cá nhân thông thường, có hạn mức, và Anthropic khuyên phần mềm khác dùng khóa API (code.claude.com/docs/en/legal-and-compliance). Màn hình phải nói rõ điều đó.
  - Khóa API, dùng tới đâu trả tới đó, hợp khi đông khách.
Dán khóa, TISA Agent hỏi thử hãng một câu ngắn thật: khóa sai, tài khoản hết tiền là báo ngay, khỏi đợi tới lúc khách nhắn mới biết. Được thì lưu rồi đặt làm model chính.

Tệp này dùng chung y nguyên cho cả hai bản (V6.21): trang /tisa-cai-vps/ai của VPS trong Nhiều máy, và trang Tài khoản TISA.
"""
from __future__ import annotations

import os
import re
import subprocess
import sys
import tempfile
import time

import tisa_tai_khoan as tk

HANG = {
    "claude": {"ten": "Claude", "nha": "anthropic-api", "o": "anthropic_api_key", "dau": "sk-ant-", "lay": "https://platform.claude.com/keys/api-keys", "nap": "https://platform.claude.com/settings/billing",
               "mau": {k: rf"claude-{d}-(\d{{1,2}})(?:-(\d{{1,2}}))?$" for k, d in (("tiet_kiem", "haiku"), ("thong_minh", "sonnet"), ("manh", "opus"))}, "du": {"tiet_kiem": "claude-haiku-5-5", "thong_minh": "claude-sonnet-5-6", "manh": "claude-opus-5-6"}},
    "chatgpt": {"ten": "ChatGPT", "nha": "openai", "o": "openai_api_key", "dau": "sk-", "lay": "https://platform.openai.com/api-keys", "nap": "https://platform.openai.com/settings/organization/billing/overview",
                "mau": {"tiet_kiem": r"gpt-(\d+)(?:\.(\d+))?-mini$", "thong_minh": r"gpt-(\d+)(?:\.(\d+))?$"}, "du": {"tiet_kiem": "gpt-4o-mini", "thong_minh": "gpt-4o"}},
    "gemini": {"ten": "Gemini", "nha": "gemini", "o": "gemini_api_key", "dau": "", "lay": "https://aistudio.google.com/apikey", "nap": "https://aistudio.google.com/usage",
               "mau": {"tiet_kiem": r"gemini-(\d+)(?:\.(\d+))?-flash$", "thong_minh": r"gemini-(\d+)(?:\.(\d+))?-pro$"}, "du": {"tiet_kiem": "gemini-2.5-flash", "thong_minh": "gemini-2.5-pro"}},
}


# Gói tháng đăng nhập được trên VPS: thẻ nào ở trang Models, và dòng model nào ứng với ba mức.
GOI = {
    "claude": {"nha": "anthropic-cli", "mau": HANG["claude"]["mau"], "du": HANG["claude"]["du"]},
    "chatgpt": {"nha": "openai-oauth", "mau": {"tiet_kiem": r"gpt-(\d+)(?:\.(\d+))?-(?:luna|mini)$", "thong_minh": r"gpt-(\d+)(?:\.(\d+))?-sol$", "manh": r"gpt-(\d+)(?:\.(\d+))?-astra$"}, "du": {}},
}
MUC = ("tiet_kiem", "thong_minh", "manh")
CAU_THU = "Trả lời đúng một chữ: OK"
HAN_CHO = 14 * 60              # giây: mã ChatGPT sống 15 phút
_cho: dict = {}                # lượt đăng nhập đang chờ. Điện thoại hay tải lại trang khi chuyển qua lại, mở lại thì làm tiếp được đúng mã cũ


def la_vps() -> bool:
    """TISA Agent đang chạy trên VPS chứ không phải máy tính của chủ."""
    try:
        import tisa_may_chu
        return bool(tisa_may_chu.la_may_chu())
    except ImportError:                                         # bản Nhiều máy: VPS là máy Linux không có màn hình
        return sys.platform.startswith("linux") and not (os.getenv("DISPLAY") or os.getenv("WAYLAND_DISPLAY"))


def _bao_doi() -> None:
    """Báo phần dùng chung kết nối biết có thay đổi để gửi sang máy khác sớm, bản nào có thì dùng."""
    co = getattr(tk, "_co_doi", None)
    if co is not None:
        co.set()


def _dia_chi(hang: str) -> str:
    thu = os.getenv("TISA_THU_AI") or ""                       # bộ thử trỏ sang máy AI giả
    if re.match(r"http://127\.0\.0\.1:\d+$", thu):
        return thu + "/" + hang
    return {"claude": "https://api.anthropic.com", "chatgpt": "https://api.openai.com", "gemini": "https://generativelanguage.googleapis.com"}[hang]


def _dau_trang(hang: str, khoa: str) -> dict:
    return {"claude": {"x-api-key": khoa, "anthropic-version": "2023-06-01"}, "chatgpt": {"authorization": "Bearer " + khoa}, "gemini": {"x-goog-api-key": khoa}}[hang]


def _loi(hang: str, r) -> tk.LoiCong:
    h, chu = HANG[hang], r.text[:2000].lower()
    if "not scoped to a workspace" in chu:                      # khóa Claude tạo cho cả tổ chức: mỗi lời gọi phải kèm mã workspace
        return tk.LoiCong("Khóa này tạo cho cả tổ chức nên chưa dùng được. Tạo khóa mới, ở ô Scope chọn Default workspace, rồi dán lại.")
    if any(x in chu for x in ("credit balance", "insufficient_quota", "billing", "exceeded your current quota")):
        return tk.LoiCong(f"Khóa đúng, nhưng tài khoản {h['ten']} chưa có tiền hoặc đã hết. Bấm Nạp tiền, nạp xong rồi bấm Gắn lại.")
    if r.status_code in (401, 403) or "api key not valid" in chu or "api_key_invalid" in chu:
        return tk.LoiCong(f"{h['ten']} không nhận khóa này. Tạo khóa mới, chép nguyên cả dòng rồi dán lại.")
    if r.status_code == 429:
        return tk.LoiCong(f"{h['ten']} đang giới hạn khóa này. Đợi một phút rồi bấm Gắn lại.")
    return tk.LoiCong(f"{h['ten']} đang trục trặc ({r.status_code}). Đợi vài phút rồi bấm Gắn lại.")


def _chon(hang: str, ds: list, muc: str, bang: dict = HANG) -> str:
    """Bản mới nhất của dòng model đã chọn, trong những model khóa (hoặc gói) này dùng được."""
    h, co = bang[hang], []
    muc = muc if muc in h["mau"] else "thong_minh"
    for x in ds:
        m = re.fullmatch(h["mau"][muc], x)
        if m:
            co.append(((int(m[1]), int(m[2] or 0)), x))
    return max(co)[1] if co else h["du"].get(muc) or next(iter(ds), "")


def _hoi(c, hang: str, khoa: str, model: str):
    goc, hd = _dia_chi(hang), _dau_trang(hang, khoa)
    cau = CAU_THU
    if hang == "claude":
        return c.post(goc + "/v1/messages", headers=hd, json={"model": model, "max_tokens": 200, "messages": [{"role": "user", "content": cau}]})
    if hang == "chatgpt":
        return c.post(goc + "/v1/chat/completions", headers=hd, json={"model": model, "messages": [{"role": "user", "content": cau}]})
    return c.post(goc + f"/v1beta/models/{model}:generateContent", headers=hd, json={"contents": [{"parts": [{"text": cau}]}]})


def gan(hang: str, khoa: str, muc: str = "") -> dict:
    import httpx

    import config as cfgmod
    import main as M
    h = HANG.get(hang)
    khoa, muc = re.sub(r"\s+", "", str(khoa or "")).strip("\"'"), muc if muc in MUC else "thong_minh"
    if not h:
        raise tk.LoiCong("Chọn Claude, ChatGPT hoặc Gemini.")
    if len(khoa) < 20 or not khoa.isascii():
        raise tk.LoiCong("Ô này cần khóa API, là một dòng chữ dài. Bấm Lấy khóa để tạo rồi dán vào.")
    if khoa.startswith("sk-ant-oat") or hang == "chatgpt" and khoa.startswith("sk-ant-") or h["dau"] and not khoa.startswith(h["dau"]):
        raise tk.LoiCong(f"Đây không phải khóa API của {h['ten']}. Khóa {h['ten']} bắt đầu bằng {h['dau']}{'api' if hang == 'claude' else ''}")
    try:
        with httpx.Client(timeout=httpx.Timeout(60, connect=20)) as c:
            r = c.get(_dia_chi(hang) + ("/v1beta/models?pageSize=200" if hang == "gemini" else "/v1/models?limit=100" if hang == "claude" else "/v1/models"), headers=_dau_trang(hang, khoa))
            if r.status_code != 200:
                raise _loi(hang, r)
            j = r.json()
            ds = [str(x.get("id") or x.get("name") or "").split("/")[-1] for x in j.get("data") or j.get("models") or []]
            model = _chon(hang, ds, muc)
            r = _hoi(c, hang, khoa, model)
            if r.status_code != 200:
                raise _loi(hang, r)
    except httpx.HTTPError as e:
        raise tk.LoiCong(f"Chưa gọi được {h['ten']} ({type(e).__name__}). Kiểm tra mạng rồi bấm Gắn lại.") from e
    cfg = cfgmod.read_settings()
    m = cfg["model"]
    m[h["o"]] = khoa
    M._routing_key_saved(m, h["o"], "")
    # Máy tính ở nhà đang chat bằng gói tháng thì giữ nguyên, khóa chỉ gửi sang VPS: đổi luôn ở đây là chủ chat hằng ngày cũng mất tiền theo lượt.
    dat = la_vps() or not _dang_chay(m)
    if dat:
        M._set_main_model(cfg, h["nha"], model)
    cfgmod.write_settings(cfg)
    M._clear_pin_limit(h["nha"])
    _bao_doi()
    tk.nhat_ky(f"gắn AI: {h['ten']}, {model}{'' if dat else ', chỉ gửi khóa sang VPS'}")
    return {"ok": True, "chu": f"Đã gắn {h['ten']} ({model}). AI vừa trả lời thử được." + ("" if dat else " VPS nhận khóa sau khoảng một phút."), "model": model}


# ------------------------------------------------------------------ đăng nhập gói đang trả tiền, ngay trên VPS
def _chi_vps(hang: str) -> dict:
    if hang not in GOI:
        raise tk.LoiCong("Gói Gemini chưa dùng được trong phần mềm khác. Chọn dán khóa API của Gemini, hoặc đăng nhập gói Claude, ChatGPT.")
    if not la_vps():
        raise tk.LoiCong("Đăng nhập gói phải làm ngay trên VPS. Bấm Mở VPS để đăng nhập.")
    if os.environ.get("TISA_TAI_KHOAN_MA", "").startswith("MC-"):      # máy chủ Học Viện trông giữ hộ: không giữ phiên đăng nhập gói của học viên
        raise tk.LoiCong("Máy chủ do Học Viện trông giữ thì dùng khóa API. Gói tháng chỉ đăng nhập trên VPS của chính anh/chị.")
    return GOI[hang]


def _da_vao(hang: str) -> bool:
    """VPS đã đăng nhập gói của hãng này chưa. Chỉ xem có hay không, không đọc nội dung phiên."""
    import claude_cli
    import config as cfgmod
    if hang == "claude":
        return claude_cli._cred_path().exists()
    return bool(((cfgmod.read_settings().get("model") or {}).get("openai_oauth") or {}).get("refresh_token"))


def goi_mo(hang: str) -> dict:
    """Xin link (Claude) hoặc mã (ChatGPT) của chính hãng. Claude Code quá cũ thì tự nâng trước, trang hỏi lại sau vài giây."""
    import main as M
    _chi_vps(hang)
    _cho.clear()
    if hang == "claude":
        r = M.claude_login_start()
        if r.get("updating"):
            return {"ok": True, "cho": True, "chu": "Đang nâng Claude Code trên VPS lên bản mới, mất 1 đến 2 phút."}
        if not r.get("ok") or not r.get("url"):
            raise tk.LoiCong(str(r.get("error") or "Chưa lấy được link đăng nhập. Đợi một phút rồi bấm lại."))
        return _nho(hang, r["url"])
    import openai_oauth
    try:
        d = openai_oauth.start_device()
    except Exception as e:  # noqa: BLE001 - lỗi mạng, hãng từ chối: nói lại đúng câu đã Việt hóa sẵn
        raise tk.LoiCong(str(e) or "Chưa xin được mã từ ChatGPT. Đợi một phút rồi bấm lại.") from e
    return _nho(hang, d.get("verification_uri") or d.get("url") or "https://auth.openai.com/codex/device", d.get("user_code") or "")


def _nho(hang: str, link: str, ma: str = "") -> dict:
    _cho.update(hang=hang, link=link, ma=ma, luc=time.time())
    return {"ok": True, "link": link, "ma": ma}


def goi_dang() -> dict:
    """Lượt đăng nhập còn đang chờ trên VPS này, để trang vừa tải lại hiện đúng mã, đúng link cũ."""
    c = dict(_cho)
    if not c or not la_vps() or time.time() - c["luc"] > HAN_CHO:
        return {"ok": True, "hang": ""}
    return {"ok": True, "hang": c["hang"], "link": c["link"], "ma": c["ma"]}


def goi_xem(hang: str) -> dict:
    """Hãng báo đăng nhập xong chưa. Trang hỏi mỗi vài giây khi đang chờ."""
    import main as M
    _chi_vps(hang)
    if hang == "claude":
        d = M.claude_login_poll()
        ra = {"ok": True, "xong": bool(d.get("connected")), "loi": str(d.get("error") or "") if d.get("ended") else ""}
    else:
        d = M.oauth_openai_poll()
        ra = {"ok": True, "xong": d.get("status") == "connected", "loi": str(d.get("error") or "") if d.get("status") == "error" else ""}
    if ra["xong"] or ra["loi"]:
        _cho.clear()
    return ra


def goi_ma(hang: str, ma: str) -> dict:
    """Mã Claude đưa ở trang đăng nhập: chuyển thẳng cho Claude Code, không lưu, không ghi nhật ký."""
    import main as M
    _chi_vps(hang)
    ma = re.sub(r"\s+", "", str(ma or ""))
    if len(ma) < 10 or ma.startswith("sk-ant-"):
        raise tk.LoiCong("Ô này cần mã Claude vừa đưa ở trang đăng nhập. Chép nguyên cả dòng rồi dán lại.")
    d = M.claude_login_code(ma)
    if not d.get("ok"):
        loi = str(d.get("error") or "")
        if not loi or re.search(r"invalid|accepted|oauth|failed|error", loi, re.I):      # câu tiếng Anh của Claude Code: nói lại cho dễ hiểu
            loi = "Claude chưa nhận mã này. Chép nguyên cả dòng mã rồi dán lại, hoặc bấm Lấy link mới."
        raise tk.LoiCong(loi)
    return {"ok": True, "xong": True}


def _chay_thu(lenh: list, vao: str, env: dict) -> tuple:
    """Hỏi một câu qua công cụ của hãng, trong thư mục trống. Trả (được hay không, chữ hãng trả về)."""
    import winproc
    with tempfile.TemporaryDirectory(prefix="tisa-thu-ai-") as d:
        try:
            r = subprocess.run(lenh, input=vao, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=80, env=env, cwd=d, **winproc.kwargs_no_window())
        except subprocess.TimeoutExpired:
            return False, "quá 80 giây chưa trả lời"
        except OSError as e:
            return False, f"{type(e).__name__}: {e}"
    return r.returncode == 0 and bool(r.stdout.strip()), (r.stdout + "\n" + r.stderr).strip()


def _hoi_goi(hang: str, model: str) -> tuple:
    import claude_auth
    import claude_cli
    env = {k: v for k, v in os.environ.items() if k not in ("ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN", "OPENAI_API_KEY")}      # phải trả lời bằng gói, không lẫn sang khóa API
    if hang == "claude":
        cli = claude_cli.find_claude_cli()
        return _chay_thu([cli, "-p", "--model", model], CAU_THU, {**env, **claude_auth.env_cho_cli()}) if cli else (False, "VPS chưa có Claude Code")
    import openai_oauth
    cli = claude_cli.find_codex_cli()
    if not cli:
        return False, "VPS chưa có Codex"
    openai_oauth.write_codex_auth()
    return _chay_thu([cli, "exec", "--skip-git-repo-check", *(["-m", model] if model else []), "-"], CAU_THU, env)


def _loi_goi(hang: str, chu: str) -> str:
    ten, x = HANG[hang]["ten"], chu.lower()
    if any(k in x for k in ("usage limit", "hit your limit", "limit reached", "rate limit", "out of credits", "quota")):
        return f"Đã đăng nhập, nhưng gói {ten} đang hết lượt. Đợi hãng mở lượt mới, hoặc dán khóa API để dùng ngay."
    if any(k in x for k in ("subscription", "not eligible", "upgrade to", "does not have access")):
        return f"Đã đăng nhập, nhưng tài khoản {ten} này chưa có gói trả tiền dùng được ở đây. Kiểm tra lại gói, hoặc đăng nhập tài khoản khác."
    if any(k in x for k in ("401", "unauthorized", "not logged in", "authentication", "/login")):
        return f"{ten} chưa nhận lần đăng nhập này. Bấm Lấy link mới rồi đăng nhập lại."
    return f"Đã đăng nhập, nhưng {ten} chưa trả lời câu hỏi thử. Đợi một phút rồi bấm Dùng gói này."


def goi_xong(hang: str, muc: str = "") -> dict:
    """Đăng nhập xong: chọn model mới nhất của mức đã chọn, hỏi thử một câu, trả lời được mới đặt làm AI chính của VPS."""
    import asyncio

    import claude_auth
    import claude_cli
    import config as cfgmod
    import main as M
    g, ten, muc = _chi_vps(hang), HANG[hang]["ten"], muc if muc in MUC else "thong_minh"
    if not _da_vao(hang):
        raise tk.LoiCong(f"VPS chưa đăng nhập gói {ten}. Bấm Lấy link đăng nhập.")
    if hang == "claude":
        cfg = cfgmod.read_settings()
        if (cfg.get("model") or {}).get("claude_auth") == claude_auth.API_KEY:      # thẻ Claude Code đang để chế độ khóa API: không đổi thì gói vừa đăng nhập không được dùng
            cfg["model"]["claude_auth"] = claude_auth.SUBSCRIPTION
            cfgmod.write_settings(cfg)
            claude_cli.auth_quen_cache()
        ds = claude_cli.list_models() or []
    else:
        import openai_oauth
        ds = openai_oauth.list_models() or []
        ds = asyncio.run(ds) if asyncio.iscoroutine(ds) else ds
    ds = [str(x.get("id") or "") if isinstance(x, dict) else str(x) for x in ds]
    # VPS mới cài: Claude Code chưa kịp tải danh mục, chỉ biết model lúc nó ra đời. Thử bản mới nhất TISA Agent biết trước, gói không có thì mới lùi về danh sách đó.
    moi = GOI[hang]["du"].get(muc)
    cu, model = _chon(hang, ds, muc, GOI), _chon(hang, ds + [moi] if moi else ds, muc, GOI)
    duoc, chu = _hoi_goi(hang, model)
    if not duoc and model != cu and re.search(r"model", chu, re.I):
        model = cu
        duoc, chu = _hoi_goi(hang, model)
    if not duoc:
        tk.nhat_ky(f"gói {ten} chưa trả lời thử ({model}): {chu[-160:]}")
        raise tk.LoiCong(_loi_goi(hang, chu))
    cfg = cfgmod.read_settings()
    M._set_main_model(cfg, g["nha"], model)
    cfgmod.write_settings(cfg)
    M._clear_pin_limit(g["nha"])
    _cho.clear()
    _bao_doi()
    tk.nhat_ky(f"VPS dùng gói {ten}, {model}")
    return {"ok": True, "chu": f"VPS đang dùng gói {ten} của anh/chị ({model}). AI vừa trả lời thử được.", "model": model}


def dang_dung() -> dict:
    """AI đang trả lời ở máy này: hãng, model, có khóa của hãng nào và đã đăng nhập gói nào rồi."""
    import config as cfgmod
    m = cfgmod.read_settings().get("model") or {}
    chinh = m.get("main") or {}
    return {"chay": _dang_chay(m), "model": chinh.get("model") or "", "hang": next((k for k, h in HANG.items() if chinh.get("provider") in (h["nha"], GOI.get(k, {}).get("nha"))), ""), "goi": [k for k in GOI if _da_vao(k)], "co": [k for k, h in HANG.items() if m.get(h["o"])],
            "link": {k: {"lay": h["lay"], "nap": h["nap"]} for k, h in HANG.items()}}


def _dang_chay(m: dict) -> bool:
    """Máy này đã có AI chạy được chưa: khóa API của model chính, hoặc gói tháng đã đăng nhập."""
    import claude_cli
    nha = (m.get("main") or {}).get("provider") or "anthropic-cli"
    if nha == "anthropic-cli":
        return bool(m.get("claude_oauth_token") or os.getenv("CLAUDE_CODE_OAUTH_TOKEN") or claude_cli._cred_path().exists())
    if nha == "openai-oauth":
        return bool((m.get("openai_oauth") or {}).get("refresh_token"))
    o = next((h["o"] for h in HANG.values() if h["nha"] == nha), "")
    return bool(m.get(o)) if o else True


def tu_chon() -> None:
    """VPS vừa nhận khóa API từ máy tính (kho kết nối chung) mà model chính vẫn là gói tháng chưa đăng nhập ở đây: tự chuyển sang khóa đó, chủ khỏi vào VPS bấm thêm lần nữa."""
    import config as cfgmod
    cfg = cfgmod.read_settings()
    m = cfg.get("model") or {}
    if not _dang_chay(m):
        hang = next((k for k, h in HANG.items() if m.get(h["o"])), "")
        if hang:
            import main as M
            h = HANG[hang]
            cat = (m.get("catalog") or {}).get(h["nha"]) or []
            M._routing_key_saved(m, h["o"], "")
            M._set_main_model(cfg, h["nha"], _chon(hang, [str(x) for x in cat], "thong_minh"))
            cfgmod.write_settings(cfg)
            tk.nhat_ky(f"VPS dùng khóa {h['ten']} nhận từ máy tính làm model chính")
