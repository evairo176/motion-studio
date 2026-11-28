import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";

// Muat .env dari root server (dua level di atas src/ atau dist/).
// Node 20.6+ punya process.loadEnvFile; tidak perlu dotenv.
const akarServer = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
try {
  process.loadEnvFile(path.join(akarServer, ".env"));
} catch {
  // .env opsional kalau env sudah disuntik dari luar.
}

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  PORT: z.coerce.number().int().positive().default(4185),
  STORAGE_ROOT: z.string().min(1),
  RENDER_FPS: z.coerce.number().int().positive().default(30),
  CHROME_PATH: z.string().default("/usr/bin/google-chrome"),
  FFMPEG_PATH: z.string().default("/home/evairo176/tools/bin/ffmpeg"),
  /// Batas CPU render dalam persen (1-100). 60 = pakai maks 60% core mesin.
  RENDER_CPU_MAX: z.coerce.number().int().min(10).max(100).default(60),
  /// Shim taskset untuk Chrome. Kosong = tanpa batas affinity.
  CHROME_SHIM: z.string().default("/home/evairo176/tools/chrome-render-shim.sh"),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  // Gagal cepat: konfigurasi salah lebih baik ketahuan saat boot.
  console.error("Konfigurasi environment tidak valid:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = {
  databaseUrl: parsed.data.DATABASE_URL,
  port: parsed.data.PORT,
  storageRoot: path.resolve(parsed.data.STORAGE_ROOT),
  maxUploadBytes: 40 * 1024 * 1024,
  renderFps: parsed.data.RENDER_FPS,
  chromePath: parsed.data.CHROME_PATH,
  ffmpegPath: parsed.data.FFMPEG_PATH,
  renderCpuMax: parsed.data.RENDER_CPU_MAX,
  chromeShim: parsed.data.CHROME_SHIM,
};
