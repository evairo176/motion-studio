/**
 * Render deck -> MP4 tanpa browser interaktif.
 *
 * Strategi: bangun satu halaman HTML statis dari deck (tiap adegan satu <section>),
 * jalankan Chrome headless, seek waktu dengan menggeser kelas aktif per frame,
 * screenshot per frame, lalu gabung pakai ffmpeg.
 *
 * Kenapa frame-per-frame, bukan captureStream: hasil deterministik, durasi presisi,
 * dan tidak bergantung pada realtime clock mesin.
 */
import { spawn } from "node:child_process";
import os from "node:os";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";

export interface AdeganRender {
  id: string;
  badge: string;
  mulai: number;
  selesai: number;
  subtitle: string;
  aksen?: string;
}

export interface OpsiRender {
  adegan: AdeganRender[];
  lebar: number;
  tinggi: number;
  fps: number;
  /** Folder kerja sementara; dibersihkan sesudah selesai. */
  dirKerja: string;
  keluarMp4: string;
  chromePath: string;
  ffmpegPath: string;
  /** Jumlah core yang boleh dipakai (dihitung dari RENDER_CPU_MAX). */
  coreMaks?: number;
  onProgress?: (persen: number, frame: number, total: number) => void;
}

/** Rentang core untuk taskset, mis. coreMaks=7 -> "0-6". */
function rangeCore(coreMaks?: number): string | null {
  if (!coreMaks || coreMaks <= 0) return null;
  const total = os.cpus().length;
  if (coreMaks >= total) return null;
  return `0-${coreMaks - 1}`;
}

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Halaman HTML deterministik: hanya adegan aktif yang terlihat. */
function htmlDeck(adegan: AdeganRender[], lebar: number, tinggi: number) {
  const sections = adegan
    .map(
      (a, i) => `
    <section class="adegan${i === 0 ? " aktif" : ""}" data-i="${i}">
      <div class="badge">${escape(a.badge)}</div>
      <div class="isi"><p class="sub">${escape(a.subtitle)}</p></div>
      <div class="bar"><span></span></div>
    </section>`
    )
    .join("");
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    *{margin:0;padding:0;box-sizing:border-box}
    html,body{width:${lebar}px;height:${tinggi}px;overflow:hidden;background:#070b14}
    body{font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;color:#eef2ff}
    #panggung{position:relative;width:${lebar}px;height:${tinggi}px;overflow:hidden;
      background:radial-gradient(circle at 50% 0%,#12203c 0%,#070b14 62%)}
    .adegan{position:absolute;inset:0;display:none;flex-direction:column;
      justify-content:space-between;padding:${Math.round(tinggi * 0.07)}px ${Math.round(lebar * 0.08)}px}
    .adegan.aktif{display:flex}
    .badge{font-size:${Math.round(lebar * 0.038)}px;letter-spacing:.14em;text-transform:uppercase;
      font-weight:700;color:#7dd3fc}
    .isi{flex:1;display:flex;align-items:center;justify-content:center;text-align:center}
    .sub{font-size:${Math.round(lebar * 0.058)}px;line-height:1.42;font-weight:600;
      max-width:92%;text-wrap:balance}
    .bar{height:${Math.max(4, Math.round(tinggi * 0.004))}px;background:rgba(255,255,255,.12);
      border-radius:99px;overflow:hidden}
    .bar span{display:block;height:100%;width:0;background:linear-gradient(90deg,#38bdf8,#a78bfa)}
  </style></head><body><div id="panggung">${sections}</div>
  <script>
    window.pilih = (i, maju) => {
      const semua = document.querySelectorAll('.adegan');
      semua.forEach((s, k) => s.classList.toggle('aktif', k === i));
      const bar = document.querySelectorAll('.adegan')[i]?.querySelector('.bar span');
      if (bar) bar.style.width = Math.round(Math.min(1, Math.max(0, maju)) * 100) + '%';
      return true;
    };
  </script></body></html>`;
}

function durasiTotal(adegan: AdeganRender[]) {
  return adegan.reduce((maks, a) => Math.max(maks, a.selesai), 0);
}

/** Jalankan ffmpeg dan tunggu sampai selesai; stderr disimpan bila gagal. */
function jalankanFfmpeg(bin: string, args: string[], rangeCoreCpu?: string | null, niceLevel = 19) {
  return new Promise<void>((resolve, reject) => {
    // taskset + nice: batasi core dan turunkan prioritas supaya mesin tetap responsif.
    const cmdArgs = rangeCoreCpu
      ? ["-n", String(niceLevel), "taskset", "-c", rangeCoreCpu, bin, ...args]
      : ["-n", String(niceLevel), bin, ...args];
    const p = spawn("nice", cmdArgs, { stdio: ["ignore", "ignore", "pipe"] });
    let err = "";
    p.stderr.on("data", (d) => {
      err += String(d);
      if (err.length > 20000) err = err.slice(-20000);
    });
    p.on("error", reject);
    p.on("close", (kode) =>
      kode === 0 ? resolve() : reject(new Error(`ffmpeg exit ${kode}: ${err.slice(-1200)}`))
    );
  });
}

export async function renderVideo(opsi: OpsiRender): Promise<{ durasiDetik: number; frameTotal: number }> {
  const { adegan, lebar, tinggi, fps, dirKerja, keluarMp4, chromePath, ffmpegPath, coreMaks } = opsi;
  if (!adegan.length) throw new Error("deck tidak punya adegan");

  const total = durasiTotal(adegan);
  if (total <= 0) throw new Error("durasi deck nol");

  if (!existsSync(chromePath)) throw new Error(`chrome tidak ada: ${chromePath}`);
  if (!existsSync(ffmpegPath)) throw new Error(`ffmpeg tidak ada: ${ffmpegPath}`);

  const rangeCpu = rangeCore(coreMaks);

  const dirFrame = path.join(dirKerja, "frame");
  await rm(dirKerja, { recursive: true, force: true });
  await mkdir(dirFrame, { recursive: true });

  const htmlPath = path.join(dirKerja, "deck.html");
  await writeFile(htmlPath, htmlDeck(adegan, lebar, tinggi), "utf8");

  const frameTotal = Math.max(1, Math.round(total * fps));

  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-dev-shm-usage",
      "--disable-gpu",
      "--hide-scrollbars",
      "--force-color-profile=srgb",
      `--window-size=${lebar},${tinggi}`,
    ],
    defaultViewport: { width: lebar, height: tinggi, deviceScaleFactor: 1 },
  });

  try {
    const page = await browser.newPage();
    await page.goto(`file://${htmlPath}`, { waitUntil: "load" });
    await page.evaluate(() => (globalThis as unknown as { document: { fonts: { ready: Promise<unknown> } } }).document.fonts.ready);

    for (let f = 0; f < frameTotal; f++) {
      const t = f / fps;
      // adegan terakhir yang mulai <= t; kalau t sebelum adegan pertama, pakai yang pertama
      let idx = 0;
      for (let i = 0; i < adegan.length; i++) if (adegan[i].mulai <= t) idx = i;
      const a = adegan[idx];
      const span = Math.max(0.001, a.selesai - a.mulai);
      const maju = (t - a.mulai) / span;
      await page.evaluate((i: number, m: number) => {
        const g = globalThis as unknown as { pilih: (a: number, b: number) => void };
        g.pilih(i, m);
      }, idx, maju);
      const nama = path.join(dirFrame, `f${String(f).padStart(6, "0")}.png`);
      await page.screenshot({ path: nama as `${string}.png`, type: "png" });
      if (f % Math.max(1, Math.round(fps / 2)) === 0 || f === frameTotal - 1) {
        opsi.onProgress?.(Math.round(((f + 1) / frameTotal) * 92), f + 1, frameTotal);
      }
    }
  } finally {
    await browser.close();
  }

  await jalankanFfmpeg(
    ffmpegPath,
    [
      "-y",
      "-framerate", String(fps),
      "-i", path.join(dirFrame, "f%06d.png"),
      "-c:v", "libx264",
      "-preset", "medium",
      "-crf", "20",
      "-pix_fmt", "yuv420p",
      "-movflags", "+faststart",
      // Batasi thread encoder sebanding jatah core, biar tidak oversubscribe.
      ...(coreMaks ? ["-threads", String(Math.max(1, coreMaks))] : []),
      keluarMp4,
    ],
    rangeCpu,
  );

  await rm(dirFrame, { recursive: true, force: true });
  opsi.onProgress?.(100, frameTotal, frameTotal);
  return { durasiDetik: total, frameTotal };
}
