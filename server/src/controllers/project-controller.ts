import type { Request, Response } from "express";
import { asinkron, HttpError } from "../http.js";
import { env } from "../config.js";
import { jenisDariEkstensi, simpanAsset } from "../storage.js";
import { bacaScriptDariZip, deckDariPaket } from "../services/paket-konten.js";
import { buatProjectSchema, ubahProjectSchema } from "../validators.js";
import {
  buatProject,
  daftarProject,
  detailProject,
  hapusAsset,
  hapusProject,
  tambahAsset,
  ubahProject,
} from "../services/project-service.js";

export const daftar = asinkron(async (_req: Request, res: Response) => {
  res.json({ items: await daftarProject() });
});

export const detail = asinkron(async (req: Request, res: Response) => {
  res.json(await detailProject(req.params.id));
});

export const buat = asinkron(async (req: Request, res: Response) => {
  const data = buatProjectSchema.parse(req.body);
  const p = await buatProject(data);
  res.status(201).json(p);
});

export const ubah = asinkron(async (req: Request, res: Response) => {
  const data = ubahProjectSchema.parse(req.body);
  res.json(await ubahProject(req.params.id, data));
});

export const hapus = asinkron(async (req: Request, res: Response) => {
  res.json(await hapusProject(req.params.id));
});

export const unggah = asinkron(async (req: Request, res: Response) => {
  const file = req.file;
  if (!file) throw new HttpError(400, "file wajib (field: file)");
  if (file.size > env.maxUploadBytes) throw new HttpError(413, "file melebihi 40MB");

  const jenis = jenisDariEkstensi(file.originalname.slice(file.originalname.lastIndexOf(".")));
  if (!jenis) throw new HttpError(400, `ekstensi tidak didukung: ${file.originalname}`);

  const { relPath } = await simpanAsset(req.params.id, file.originalname, file.buffer);
  const asset = await tambahAsset(req.params.id, {
    kind: jenis,
    relPath,
    fileName: file.originalname,
    mimeType: file.mimetype || "application/octet-stream",
    size: file.size,
  });

  // Kalau zip-nya paket konten (ada voice/script.json), deck project ikut
  // diperbarui. Tanpa ini upload hanya menumpuk file dan preview tidak berubah.
  if (file.originalname.toLowerCase().endsWith(".zip")) {
    const script = await bacaScriptDariZip(file.buffer);
    if (script?.beats?.length) {
      const deck = deckDariPaket(script, file.originalname.replace(/\.zip$/i, ""));
      await ubahProject(req.params.id, { deck });
      res.status(201).json({ ...asset, deckDiperbarui: true, adegan: deck.adegan.length });
      return;
    }
  }

  res.status(201).json(asset);
});

export const hapusSatuAsset = asinkron(async (req: Request, res: Response) => {
  res.json(await hapusAsset(req.params.id, req.params.assetId));
});
