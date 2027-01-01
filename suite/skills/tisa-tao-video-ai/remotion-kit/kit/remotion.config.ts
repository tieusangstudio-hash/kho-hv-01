import os from "node:os";
import {Config} from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setConcurrency(null); // tự chọn theo số core

// VPS (Linux không màn hình): nhường máy cho TISA Agent; máy nhỏ thì vẽ từng khung một để không hết bộ nhớ.
if (process.platform === "linux" && !process.env.DISPLAY && !process.env.WAYLAND_DISPLAY) {
  try { os.setPriority(10); } catch { /* không được phép thì giữ như thường */ }
  const ram = Math.min(os.totalmem(), process.constrainedMemory?.() || Infinity); // tính cả giới hạn của Docker
  if (ram < 6 * 1024 ** 3 || os.cpus().length <= 2) {
    Config.setConcurrency(1);
    Config.setOffthreadVideoCacheSizeInBytes(128 * 1024 * 1024);
    Config.setDisallowParallelEncoding(true); // vẽ hết khung rồi mới nén, mỗi lúc một việc nặng
  }
}
