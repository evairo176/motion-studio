/**
 * Endpoint render.
 *
 * Progress dikirim lewat SSE (/render/:id/events) supaya UI bisa menampilkan
 * notifikasi mengambang realtime tanpa polling agresif. Polling biasa tetap
 * tersedia lewat GET /renders/:id untuk klien yang tidak pakai EventSource.
 */
import type { Request, Response } from "express";
import { prisma as db } from "../db.js";
import { env } from "../config.js";
import { asinkron } from "../http.js";

/** Buat job render baru untuk project. */
export const mintaRender = asinkron(async (req: Request, res: Response) => {
  const projectId = req.params.id;
  const project = await db.project.findUnique({ where: { id: projectId } });
  if (!project) return res.status(404).json({ pesan: "project tidak ditemukan" });

  const aktif = await db.render.findFirst({
    where: { projectId, status: { in: ["queued", "rendering"] } },
    orderBy: { createdAt: "desc" },
  });
  // Idempoten: kalau masih ada job jalan, kembalikan yang itu, jangan bikin duplikat.
  if (aktif) return res.status(202).json(aktif);

  const render = await db.render.create({ data: { projectId, status: "queued", progress: 0 } });
  res.status(202).json(render);
});

/** Status satu render. */
export const statusRender = asinkron(async (req: Request, res: Response) => {
  const render = await db.render.findUnique({ where: { id: req.params.renderId } });
  if (!render) return res.status(404).json({ pesan: "render tidak ditemukan" });
  res.json(render);
});

/** Riwayat render sebuah project. */
export const daftarRender = asinkron(async (req: Request, res: Response) => {
  const items = await db.render.findMany({
    where: { projectId: req.params.id },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
  res.json({ items });
});

/** Stream SSE progress sampai render selesai/gagal. */
export const aliranRender = async (req: Request, res: Response) => {
  const renderId = req.params.renderId;
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no",
  });
  res.write("retry: 2000\n\n");

  let terakhir = "";
  let hidup = true;
  const kirim = (data: unknown) => {
    const s = JSON.stringify(data);
    if (s === terakhir) return;
    terakhir = s;
    res.write(`data: ${s}\n\n`);
  };

  const tick = setInterval(() => {
    void (async () => {
      if (!hidup) return;
      try {
        const r = await db.render.findUnique({ where: { id: renderId } });
        if (!r) {
          kirim({ status: "hilang" });
          hidup = false;
          clearInterval(tick);
          res.end();
          return;
        }
        kirim({ id: r.id, status: r.status, progress: r.progress, message: r.message, size: r.size });
        if (r.status === "selesai" || r.status === "gagal") {
          hidup = false;
          clearInterval(tick);
          setTimeout(() => res.end(), 50);
        }
      } catch {
        // koneksi DB putus sesaat: biarkan tick berikutnya mencoba lagi
      }
    })();
  }, 1000);

  req.on("close", () => {
    hidup = false;
    clearInterval(tick);
  });
};

/** Unduh hasil MP4. */
export const unduhRender = asinkron(async (req: Request, res: Response) => {
  const render = await db.render.findUnique({ where: { id: req.params.renderId } });
  if (!render || render.status !== "selesai" || !render.relPath) {
    return res.status(404).json({ pesan: "render belum selesai" });
  }
  res.download(`${env.storageRoot}/${render.relPath}`, `render-${render.id}.mp4`);
});
