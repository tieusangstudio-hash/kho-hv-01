import os from "node:os";
import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setCodec("h264");

// VPS (Linux, no screen): be polite to the server next door and never run out of memory; no GPU, so 3D goes through SwiftShader.
if (process.platform === "linux" && !process.env.DISPLAY && !process.env.WAYLAND_DISPLAY) {
  try { os.setPriority(10); } catch { /* not allowed: keep the normal priority */ }
  Config.setChromiumOpenGlRenderer("swangle");
  if (os.totalmem() < 6 * 1024 ** 3 || os.cpus().length <= 2) {
    Config.setConcurrency(1);
    Config.setOffthreadVideoCacheSizeInBytes(256 * 1024 * 1024);
  }
}
