import os from "node:os";
import {Config} from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setConcurrency(null); // tự chọn theo số core

// VPS (Linux không màn hình): nhường máy cho TISA BOT; máy nhỏ thì vẽ từng khung một để không hết bộ nhớ.
if (process.platform === "linux" && !process.env.DISPLAY && !process.env.WAYLAND_DISPLAY) {
  try { os.setPriority(10); } catch { /* không được phép thì giữ như thường */ }
  if (os.totalmem() < 6 * 1024 ** 3 || os.cpus().length <= 2) {
    Config.setConcurrency(1);
    Config.setOffthreadVideoCacheSizeInBytes(256 * 1024 * 1024);
  }
}
