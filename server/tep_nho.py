"""tep_nho.py - đọc tệp nhỏ hay dùng mà không mở lại tệp khi nó chưa đổi (01/01/2027).

Nhật ký máy chủ lúc chủ gọi Đại Quảng Cáo: máy chủ đứng 7 đến 20 giây, loa khựng giữa câu. Đứng nhiều nhất ở chỗ mở đi mở lại vài tệp cài đặt nhỏ
(danh sách kết nối, Nhiều máy, tài khoản Zalo) trong lúc ổ đĩa đang bận. Hỏi ngày sửa của tệp thì hệ điều hành trả ngay từ bộ nhớ, mở tệp thì không.
Tệp đổi (kể cả do chương trình khác ghi) là ngày sửa, cỡ hoặc số tệp đổi theo, lần đọc sau lấy bản mới."""
from __future__ import annotations

import os
import time

_NHO: dict = {}
TOI_DA, CO_TOI_DA = 200, 400_000      # số tệp nhớ, cỡ tệp lớn nhất được nhớ


def doc(path, encoding: str = "utf-8") -> str:
    """Nội dung tệp, y như `open().read()`: không có tệp hay không đọc được thì ném OSError."""
    p = os.fspath(path)
    st = os.stat(p)
    dau = (st.st_mtime_ns, st.st_size, st.st_ino, encoding)
    co = _NHO.get(p)
    if co and co[0] == dau:
        return co[1]
    with open(p, encoding=encoding) as f:
        chu = f.read()
    # Vừa ghi xong trong nửa giây thì chưa nhớ: hai lần ghi liền nhau có thể trùng ngày sửa.
    if time.time() - st.st_mtime > 0.5 and st.st_size <= CO_TOI_DA:
        if len(_NHO) >= TOI_DA:
            _NHO.clear()
        _NHO[p] = (dau, chu)
    return chu
