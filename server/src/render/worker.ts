/**
 * Antrean render in-process.
 *
 * Satu worker serial: render berat (Chrome + ffmpeg) tidak boleh jalan paralel
 * di mesin ini. Job diambil dari DB, jadi status tetap benar walau proses
 * di-restart (job yang tertinggal di status "rendering" ditandai gagal saat boot).
 */
import path from "node:path";
import os from "node:os";
import { spawn } from "node:child_process";
import { writeFile, rm, mkdir } from "node:fs/promises";
import { prisma as db } from "../db.js";
import { env } from "../config.js";
import { type AdeganRender } from "./render-video.js";

type Deck = { adegan?: AdeganRender[]; rasio?: string };

function dimensi(rasio: string | undefined, lebarTarget = 1080) {
  if (rasio === "16:9") return { lebar: 1920, tinggi: 1080 };
  if (rasio === "1:1") return { lebar: 1080, tinggi: 1080 };
  return { lebar: lebarTarget, tinggi: Math.round((lebarTarget * 16) / 9) };
}

let berjalan = false;

/** Tandai render yang menggantung (proses mati di tengah) supaya tidak forever "rendering". */
export async function pulihkanRenderMenggantung() {
  const r = await db.render.updateMany({
    where: { status: { in: ["queued", "rendering"] } },
    data: { status: "gagal", message: "proses render berhenti (server restart)" },
  });
  if (r.count) console.log(`[render] ${r.count} render menggantung ditandai gagal`);
}

async function prosesSatu(renderId: string) {
  const render = await db.render.findUnique({ where: { id: renderId }, include: { project: true } });
  if (!render) return;

  const deck = render.project.deck as Deck;
  const adegan = Array.isArray(deck?.adegan) ? deck.adegan : [];
  if (!adegan.length) {
    await db.render.update({
      where: { id: render.id },
      data: { status: "gagal", message: "deck tidak punya adegan", selesaiAt: new Date() },
    });
    return;
  }

  const { lebar, tinggi } = dimensi(deck.rasio ?? render.project.ratio);
  const totalCore = os.cpus().length;
  // 60% dari 12 core = 7 core (dibulatkan ke bawah, minimal 1).
  const coreMaks = Math.max(1, Math.floor((totalCore * env.renderCpuMax) / 100));
  const relPath = `${render.projectId}/${render.id}.mp4`;
  const keluar = path.join(env.storageRoot, relPath);
  await db.render.update({
    where: { id: render.id },
    data: { status: "rendering", startedAt: new Date(), progress: 1, message: null },
  });

  try {
    // Render dijalankan sebagai child process DI BAWAH taskset, supaya seluruh
    // pohon proses (node -> chrome -> renderer -> ffmpeg) mewarisi affinity
    // yang sama. In-process tidak bisa: affinity proses API sudah final saat boot.
    const payloadPath = path.join(env.storageRoot, ".kerja", `${render.id}.json`);
    await mkdir(path.dirname(payloadPath), { recursive: true });
    await writeFile(
      payloadPath,
      JSON.stringify({
        adegan,
        lebar,
        tinggi,
        fps: env.renderFps,
        dirKerja: path.join(env.storageRoot, ".kerja", render.id),
        keluarMp4: keluar,
        chromePath: env.chromePath,
        ffmpegPath: env.ffmpegPath,
      }),
      "utf8"
    );

    const cliPath = new URL("./render-cli.js", import.meta.url).pathname;
    const range = coreMaks >= totalCore ? null : `0-${coreMaks - 1}`;
    const perintah = range ? "taskset" : "node";
    const argumen = range
      ? ["-c", range, process.execPath, cliPath, payloadPath]
      : [cliPath, payloadPath];

    const hasil = await new Promise<{ durasiDetik: number; frameTotal: number }>((resolve, reject) => {
      const anak = spawn(perintah, argumen, { stdio: ["ignore", "pipe", "pipe"] });
      let keluaran = "";
      let galat = "";
      anak.stdout.on("data", (d) => {
        keluaran += String(d);
        for (const baris of keluaran.split("\n")) {
          if (!baris.startsWith("PROGRESS ")) continue;
          try {
            const { persen } = JSON.parse(baris.slice(9)) as { persen: number };
            void db.render
              .update({ where: { id: render.id }, data: { progress: Math.min(99, persen) } })
              .catch(() => undefined);
          } catch {
            // baris progress parsial: abaikan, sisa buffer diproses di chunk berikut
          }
        }
        // simpan hanya ekor supaya buffer tidak tumbuh tanpa batas
        if (keluaran.length > 100000) keluaran = keluaran.slice(-50000);
      });
      anak.stderr.on("data", (d) => {
        galat += String(d);
        if (galat.length > 20000) galat = galat.slice(-20000);
      });
      anak.on("error", reject);
      anak.on("close", (kode) => {
        if (kode !== 0) return reject(new Error(galat.slice(-1200) || `render-cli exit ${kode}`));
        const cocok = keluaran.match(/HASIL (\{.*\})/);
        if (!cocok) return reject(new Error("render-cli tidak mengembalikan HASIL"));
        resolve(JSON.parse(cocok[1]) as { durasiDetik: number; frameTotal: number });
      });
    });

    await rm(payloadPath, { force: true });

    const { statSync } = await import("node:fs");
    const ukuran = statSync(keluar).size;
    await db.render.update({
      where: { id: render.id },
      data: {
        status: "selesai",
        progress: 100,
        relPath,
        size: ukuran,
        frameTotal: hasil.frameTotal,
        message: null,
        selesaiAt: new Date(),
      },
    });
    console.log(`[render] ${render.id} selesai (${ukuran} byte, ${hasil.durasiDetik.toFixed(1)}s)`);
  } catch (e) {
    const pesan = e instanceof Error ? e.message : String(e);
    await db.render.update({
      where: { id: render.id },
      data: { status: "gagal", message: pesan.slice(0, 900), selesaiAt: new Date() },
    });
    console.error(`[render] ${render.id} gagal: ${pesan.slice(0, 300)}`);
  }
}

/** Loop antrean. Dipanggil sekali dari server.ts. */
export async function mulaiWorkerRender() {
  if (berjalan) return;
  berjalan = true;
  void (async () => {
    for (;;) {
      try {
        const berikut = await db.render.findFirst({
          where: { status: "queued" },
          orderBy: { createdAt: "asc" },
        });
        if (berikut) {
          await prosesSatu(berikut.id);
          continue;
        }
      } catch (e) {
        console.error("[render] worker error:", e instanceof Error ? e.message : e);
      }
      await new Promise((r) => setTimeout(r, 1500));
    }
  })();
  console.log("[render] worker antrean aktif");
}
