"""Vá bảo mật cho máy chủ Web CRM chạy trên máy học viên (30/12/2026).

Web CRM chạy bằng máy chủ xem thử của Vite. Máy chủ đó phục vụ cả thư mục mã nguồn qua đường /@fs/, và danh sách chặn cũ
("**/.*") chỉ chặn TỆP bắt đầu bằng dấu chấm, không chặn tệp nằm TRONG thư mục .local. Hậu quả: ai biết địa chỉ CRM công khai
đều tải được cơ sở dữ liệu khách và khoá khởi tạo. Ngoài ra cổng tự làm mới trang (24678) mở ra cả mạng nội bộ.

Cách vá: chặn ở hai lớp (cổng vào của start.mjs và danh sách deny của Vite), cổng tự làm mới chỉ nghe trong máy, thêm đường
/api/tisa-ma trả mã ngẫu nhiên của bản CRM này để TISA Agent biết tên miền công khai đang mở đúng CRM trên máy hay CRM ở máy khác.
Cùng khuôn với crm_bang_khach.py: (tệp, [(chuỗi cũ, chuỗi mới)]), chuỗi cũ phải có đúng 1 lần.
"""
VA = [
    ("vite.config.ts", [
        ('deny: ["**/.*"]',
         'deny: ["**/.*", "**/.local/**", "**/.wrangler/**", "**/.git/**", "**/.sao-luu-khung/**", "**/*.sqlite*", "**/*.{crt,pem,key}"]'),
    ]),
    ("runtime/start.mjs", [
        ("import {readFile,stat} from 'node:fs/promises';\n", "import {readFile,stat,writeFile} from 'node:fs/promises';\nimport {randomBytes} from 'node:crypto';\n"),
        ("const app=express();app.disable('x-powered-by');\n",
         "const app=express();app.disable('x-powered-by');\n"
         "// TISA Agent: tệp kín của máy (dữ liệu khách, khoá, cấu hình) không bao giờ trả ra web, kể cả khi CRM có địa chỉ công khai.\n"
         "const tepKin=/[\\\\/]\\.(?:local|env|git|wrangler|dev\\.vars|sao-luu-khung)|\\.sqlite|\\.(?:pem|crt|key)$|bootstrap-token|[\\\\/]__(?:open-in-editor|inspect)/i;\n"
         "app.use((req,res,next)=>{let p=req.originalUrl.split('?')[0];for(let i=0;i<4;i++){let q;try{q=decodeURIComponent(p);}catch{break;}if(q===p)break;p=q;}\n"
         " if(tepKin.test(p)){res.status(404).type('text/plain').end('Not found');return;}next();});\n"
         "// Mã ngẫu nhiên của bản CRM này, để TISA Agent biết tên miền công khai đang mở đúng CRM trên máy này hay CRM ở máy khác.\n"
         "if(!existsSync('.local/tisa-ma'))await writeFile('.local/tisa-ma',randomBytes(12).toString('hex'));\n"
         "const maCrm=(await readFile('.local/tisa-ma','utf8')).trim();\n"
         "app.get('/api/tisa-ma',(_req,res)=>{res.type('text/plain').set('Cache-Control','no-store').end('tisa-crm:'+maCrm);});\n"),
        ("createServer({server:{middlewareMode:true},appType:'spa'})", "createServer({server:{middlewareMode:true,hmr:{host:'localhost'}},appType:'spa'})"),
    ]),
]


def ap(ten, chu):
    """Áp vá cho một tệp. Trả chuỗi mới, hoặc nguyên chuỗi nếu tệp không có trong VA."""
    for f, ds in VA:
        if f != ten:
            continue
        for cu, moi in ds:
            if chu.count(cu) != 1:
                raise SystemExit("DỪNG: vá CRM %s không khớp (%d lần): %s" % (f, chu.count(cu), cu[:80]))
            chu = chu.replace(cu, moi)
    return chu


def go(ten, chu):
    """Gỡ vá: trả nội dung như trước khi vá, để so với bản đã phát hành khi cập nhật khung web."""
    for f, ds in VA:
        if f == ten:
            for cu, moi in reversed(ds):
                chu = chu.replace(moi, cu)
    return chu
