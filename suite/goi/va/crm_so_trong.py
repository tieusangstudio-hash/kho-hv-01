"""Hai chỗ hiện sai trong Web CRM (30/12/2026): "Hiệu quả các website" ghi "NaNp NaNs" khi chưa có lượt truy cập, và nút Kết nối Gemini
ở Báo cáo bấm vào chỉ ra lỗi tiếng Anh vì bản mẫu tắt phần này (máy chủ trả 503) nên ẩn nút. Cùng khuôn với crm_bang_khach.py."""
VA = [
    ("client/src/pages/WebInsights.tsx", [
        ("time=(v:number)=>`${Math.floor(v/60)}p ${Math.round(v%60)}s`;", "time=(v:number)=>{const s=Math.round(Number(v)||0);return `${Math.floor(s/60)}p ${s%60}s`};"),
    ]),
    ("client/src/components/GeminiConnection.tsx", [
        ("if (active && e.status !== 403) {", "if (active && e.status !== 403 && e.status !== 503) {"),
    ]),
]


def ap(ten, chu):
    for f, ds in VA:
        if f == ten:
            for cu, moi in ds:
                if chu.count(cu) != 1:
                    raise SystemExit("DỪNG: vá CRM %s không khớp (%d lần): %s" % (f, chu.count(cu), cu[:80]))
                chu = chu.replace(cu, moi)
    return chu


def go(ten, chu):
    for f, ds in VA:
        if f == ten:
            for cu, moi in reversed(ds):
                chu = chu.replace(moi, cu)
    return chu
