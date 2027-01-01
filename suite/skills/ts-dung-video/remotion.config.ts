import os from "node:os";
import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setCodec("h264");

// VPS (Linux, no screen): be polite to the server next door and never run out of memory; no GPU, so 3D goes through SwiftShader.
if (process.platform === "linux" && !process.env.DISPLAY && !process.env.WAYLAND_DISPLAY) {
  try { os.setPriority(10); } catch { /* not allowed: keep the normal priority */ }
  Config.setChromiumOpenGlRenderer("swangle");
  const ram = Math.min(os.totalmem(), process.constrainedMemory?.() || Infinity); // Docker memory limit counts too
  if (ram < 6 * 1024 ** 3 || os.cpus().length <= 2) {
    Config.setConcurrency(1);
    Config.setOffthreadVideoCacheSizeInBytes(128 * 1024 * 1024);
    Config.setDisallowParallelEncoding(true); // draw all frames first, encode afterwards: one heavy job at a time
  }
}
