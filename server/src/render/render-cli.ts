/**
 * Entry point render sebagai proses terpisah.
 *
 * Kenapa dipisah: batas CPU harus dipasang dari OS (taskset) SEBELUM proses
 * lahir. Kalau render jalan in-process, affinity-nya sudah ditentukan saat API
 * start dan tidak bisa diubah per job. Dengan child process, worker bisa spawn
 * `taskset -c 0-6 node render-cli.js` sehingga Chrome + ffmpeg turunannya
 * mewarisi affinity yang sama.
 *
 * Argumen: path file JSON berisi payload job.
 */
import { readFile } from "node:fs/promises";
import { renderVideo, type AdeganRender } from "./render-video.js";

interface Payload {
  adegan: AdeganRender[];
  lebar: number;
  tinggi: number;
  fps: number;
  dirKerja: string;
  keluarMp4: string;
  chromePath: string;
  ffmpegPath: string;
  chromeShim?: string;
}

async function main() {
  const file = process.argv[2];
  if (!file) throw new Error("butuh path file payload");
  const p = JSON.parse(await readFile(file, "utf8")) as Payload;

  const hasil = await renderVideo({
    ...p,
    onProgress: (persen) => {
      // Progress dikirim ke parent lewat stdout, satu baris JSON per update.
      process.stdout.write(`PROGRESS ${JSON.stringify({ persen })}\n`);
    },
  });
  process.stdout.write(`HASIL ${JSON.stringify(hasil)}\n`);
}

main().catch((e) => {
  process.stderr.write(`ERROR ${e instanceof Error ? e.message : String(e)}\n`);
  process.exit(1);
});
