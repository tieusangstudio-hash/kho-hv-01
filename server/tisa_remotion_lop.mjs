// V4.20 TISA Agent: dựng từng graphic Remotion thành MỘT lớp trong suốt riêng (ProRes 4444 có kênh alpha),
// để Trình dựng video đặt mỗi graphic thành một khối trên làn Hình: kéo, phóng to thu nhỏ, dời giờ, xoá được.
// Cách dùng: node tisa_remotion_lop.mjs <thư mục remotion của skill> <S5|S4> <jobs.json>
//   jobs.json = [{"id": "...", "props": {...props cảnh, alpha: true, els: [một graphic]}, "f0": 12, "f1": 80, "out": "/đường/ra.mov"}]
// In "LOP i/n" sau mỗi lớp để máy chủ tính tiến độ. Bộ Remotion lấy từ node_modules của skill (không cài gì thêm).
import {createRequire} from 'module';
import fs from 'fs';
import path from 'path';

const [RD, COMP, JOBS] = process.argv.slice(2);
if (!RD || !COMP || !JOBS) { console.log('Cách dùng: node tisa_remotion_lop.mjs <remotion> <S5|S4> <jobs.json>'); process.exit(1); }
const req = createRequire(path.join(path.resolve(RD), 'package.json'));
const {bundle} = req('@remotion/bundler');
const {renderMedia, selectComposition, ensureBrowser} = req('@remotion/renderer');
const jobs = JSON.parse(fs.readFileSync(JOBS, 'utf8'));
if (!jobs.length) { console.log('LOP 0/0'); process.exit(0); }

try { await ensureBrowser({logLevel: 'warn'}); } catch (e) { console.log('Không tải được trình duyệt dựng: ' + String(e.message || e).split('\n')[0]); }
const serveUrl = await bundle({entryPoint: path.join(path.resolve(RD), 'src', 'index.ts'), publicDir: path.join(path.resolve(RD), 'public'), onProgress: () => {}});
const PARAMS = {codec: 'prores', proResProfile: '4444', pixelFormat: 'yuva444p10le', imageFormat: 'png', muted: true};
const chromiumOptions = {gl: null};
const PAR = Math.max(1, Number(process.env.PAR_LOP) || 2);
const CUNG_LUC = Math.max(1, Number(process.env.TISA_LOP_CUNG_LUC) || 3);

let xong = 0;
async function mot(j) {
  const inputProps = j.props;
  const composition = await selectComposition({serveUrl, id: COMP, inputProps, chromiumOptions});
  const f0 = Math.max(0, Math.min(composition.durationInFrames - 1, j.f0 | 0));
  const f1 = Math.max(f0 + 1, Math.min(composition.durationInFrames, j.f1 | 0));
  const part = j.out + '.part.mov';
  for (let lan = 0; lan < 2; lan++) {
    try {
      await renderMedia({composition, serveUrl, ...PARAMS, outputLocation: part, inputProps, concurrency: CUNG_LUC, chromiumOptions,
        frameRange: [f0, f1 - 1], offthreadVideoCacheSizeInBytes: 256 * 1024 * 1024});
      break;
    } catch (err) {
      console.log(`${j.id} lần ${lan} lỗi: ${String(err.message || err).split('\n')[0]}`);
      if (lan === 1) throw err;
    }
  }
  fs.renameSync(part, j.out);
  xong++;
  console.log(`LOP ${xong}/${jobs.length} ${j.id}`);
}
const hang = jobs.slice();
await Promise.all(Array.from({length: Math.min(PAR, hang.length)}, async () => { while (hang.length) await mot(hang.shift()); }));
console.log('LOP xong');
