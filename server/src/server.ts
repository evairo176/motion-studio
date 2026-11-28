import fs from "node:fs/promises";
import cors from "cors";
import express from "express";
import { env } from "./config.js";
import { prisma } from "./db.js";
import { penanganError } from "./http.js";
import { router } from "./routes.js";
import { mulaiWorkerRender, pulihkanRenderMenggantung } from "./render/worker.js";

const app = express();

app.use(cors({ origin: true }));
app.use(express.json({ limit: "2mb" }));
app.use("/api", router);

// Serve file asset apa adanya; path sudah divalidasi di storage.pathAman.
app.get("/files/:projectId/:nama", (req, res) => {
  const { projectId, nama } = req.params;
  if (!/^[a-zA-Z0-9-]+$/.test(projectId) || nama.includes("..")) {
    return res.status(400).json({ error: "path tidak valid" });
  }
  res.sendFile(`${env.storageRoot}/${projectId}/${nama}`);
});

app.use(penanganError);

async function main() {
  await fs.mkdir(env.storageRoot, { recursive: true });
  await prisma.$queryRaw`SELECT 1`;

  app.listen(env.port, () => {
    console.log(`motion-studio-api siap di :${env.port} (storage ${env.storageRoot})`);
  });

  // Render worker: pulihkan job menggantung dulu, baru mulai antrean.
  await pulihkanRenderMenggantung();
  await mulaiWorkerRender();
}

main().catch((err) => {
  console.error("gagal boot:", err);
  process.exit(1);
});
