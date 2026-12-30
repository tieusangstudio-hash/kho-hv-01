"""Vá thêm cho máy Windows (30/12/2026), áp SAU crm_chan_lo_tep.py.

Windows cho gọi tệp bằng tên rút gọn (LOCAL~1 thay cho .local) hoặc kèm đuôi ::$DATA, nên danh sách chặn theo tên đầy đủ có thể bị lách.
Chỉ xét phần nằm trong thư mục CRM: tên người dùng Windows có thể tự nó đã là tên rút gọn, chặn cả phần đó thì CRM không mở được.
Cùng khuôn với crm_bang_khach.py: (tệp, [(chuỗi cũ, chuỗi mới)]), chuỗi cũ phải có đúng 1 lần.
"""
VA = [
    ("runtime/start.mjs", [
        (" if(tepKin.test(p)){res.status(404).type('text/plain').end('Not found');return;}next();});\n",
         " const x=p.replace(/\\\\/g,'/'),i=x.toLowerCase().indexOf(gocCrm);\n"
         " if(tepKin.test(p)||/~\\d|::\\$/.test(i<0?x:x.slice(i+gocCrm.length))){res.status(404).type('text/plain').end('Not found');return;}next();});\n"
         "const gocCrm=process.cwd().replace(/\\\\/g,'/').toLowerCase();   // Windows: LOCAL~1 cũng là .local\n"),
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
