import { Router } from "express";
import multer from "multer";
import { env } from "./config.js";
import { buat, daftar, detail, hapus, hapusSatuAsset, ubah, unggah } from "./controllers/project-controller.js";

// memoryStorage: file baru menyentuh disk setelah validasi di controller.
const unggahMemori = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.maxUploadBytes, files: 1 },
});

export const router = Router();

router.get("/health", (_req, res) => res.json({ ok: true, service: "motion-studio-api" }));

router.get("/projects", daftar);
router.post("/projects", buat);
router.get("/projects/:id", detail);
router.patch("/projects/:id", ubah);
router.delete("/projects/:id", hapus);

router.post("/projects/:id/assets", unggahMemori.single("file"), unggah);
router.delete("/projects/:id/assets/:assetId", hapusSatuAsset);
