#!/usr/bin/env python3
"""Gắn bảng mô tả cộng sự (suite/mo-ta-cong-su.json) vào hồ sơ cộng sự và vào màn hình.

Sửa lời mô tả thì sửa MỘT chỗ là suite/mo-ta-cong-su.json, rồi chạy:
    python3 tools/gan_mo_ta_cong_su.py          ghi lại hồ sơ và dashboard/mo-ta-cong-su.js
    python3 tools/gan_mo_ta_cong_su.py --kiem   chỉ kiểm, thoát 1 nếu có chỗ lệch
"""
import json
import re
import sys
from pathlib import Path

GOC = Path(__file__).resolve().parent.parent
BAT_DAU, KET_THUC = "<!-- gioi-thieu:bat-dau -->", "<!-- gioi-thieu:ket-thuc -->"


def khoi(x):
    return "\n".join([BAT_DAU, "## Giới thiệu với người dùng",
                      "Người dùng hỏi em làm được gì thì trả lời theo phần này, ngắn gọn, bằng lời của mình.", "",
                      "**Nhiệm vụ:** " + x["viec"] + ".", "", "**Làm được:**", *("- " + y for y in x["lam"]), "",
                      "**Ví dụ giao việc:** \"" + x["giao"] + "\"", "", "**Cần có:** " + x["can"], KET_THUC])


def main():
    kiem, lech = "--kiem" in sys.argv, []
    ds = json.loads((GOC / "suite/mo-ta-cong-su.json").read_text(encoding="utf-8"))
    thua = {p.stem for p in (GOC / "suite/agents").glob("*.md")} ^ {x["ma"] for x in ds}
    if thua:
        sys.exit("Bảng mô tả và suite/agents lệch nhau: " + ", ".join(sorted(thua)))

    def ghi(tep, moi):
        cu = tep.read_text(encoding="utf-8") if tep.exists() else ""
        if cu != moi:
            lech.append(tep.relative_to(GOC).as_posix())
            if not kiem:
                tep.write_bytes(moi.encode("utf-8"))

    for x in ds:
        tep = GOC / "suite/agents" / (x["ma"] + ".md")
        than = re.sub(r"\n*" + re.escape(BAT_DAU) + r".*?" + re.escape(KET_THUC) + r"\n*", "\n", tep.read_text(encoding="utf-8"), flags=re.S)
        ghi(tep, than.rstrip() + "\n\n" + khoi(x) + "\n")
    bang = {x["ma"]: {k: x[k] for k in ("viec", "lam", "giao", "can")} for x in ds}
    ghi(GOC / "dashboard/mo-ta-cong-su.js", "// Tạo bởi tools/gan_mo_ta_cong_su.py từ suite/mo-ta-cong-su.json. Đừng sửa tay.\nwindow.TISAMoTa = "
        + json.dumps(bang, ensure_ascii=False, indent=1) + ";\n")
    print(("Lệch: " if kiem else "Đã ghi: ") + (", ".join(lech) or "không có tệp nào"))
    sys.exit(1 if kiem and lech else 0)


if __name__ == "__main__":
    main()
