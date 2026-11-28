import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { env } from "./config.js";

/** Ekstensi yang diizinkan per jenis asset. Menolak sisanya di boundary. */
const IZIN: Record<string, string[]> = {
  deck: [".zip"],
  audio: [".mp3", ".wav", ".m4a"],
  subtitle: [".srt", ".vtt"],
  source: [".html", ".json", ".md", ".js"],
};

export function jenisDariEkstensi(ext: string): string | null {
  const e = ext.toLowerCase();
  for (const [jenis, daftar] of Object.entries(IZIN)) {
    if (daftar.includes(e)) return jenis;
  }
  return null;
}

/**
 * Simpan buffer ke storage/<projectId>/<uuid><ext>.
 * Mengembalikan relPath (posix) yang jadi sumber kebenaran untuk unlink.
 */
export async function simpanAsset(projectId: string, namaAsli: string, buffer: Buffer): Promise<{ relPath: string; ext: string }> {
  const ext = path.extname(namaAsli).toLowerCase();
  const dir = path.join(env.storageRoot, projectId);
  await fs.mkdir(dir, { recursive: true });
  const namaSimpan = `${randomUUID()}${ext}`;
  await fs.writeFile(path.join(dir, namaSimpan), buffer);
  return { relPath: `${projectId}/${namaSimpan}`, ext };
}

/** Pastikan relPath tidak keluar dari STORAGE_ROOT sebelum menyentuh disk. */
export function pathAman(relPath: string): string {
  const penuh = path.resolve(env.storageRoot, relPath);
  const akar = env.storageRoot + path.sep;
  if (!penuh.startsWith(akar)) throw new Error("relPath di luar STORAGE_ROOT");
  return penuh;
}

/**
 * Hapus semua file milik satu project (folder projectId).
 * Idempoten: folder yang sudah tidak ada bukan error.
 */
export async function hapusFolderProject(projectId: string): Promise<number> {
  const dir = path.resolve(env.storageRoot, projectId);
  const akar = env.storageRoot + path.sep;
  if (!dir.startsWith(akar)) throw new Error("projectId di luar STORAGE_ROOT");

  let jumlah = 0;
  try {
    const isi = await fs.readdir(dir);
    jumlah = isi.length;
  } catch {
    return 0;
  }
  await fs.rm(dir, { recursive: true, force: true });
  return jumlah;
}

/** Hapus satu file; tidak error kalau sudah hilang. */
export async function hapusFile(relPath: string): Promise<boolean> {
  try {
    await fs.unlink(pathAman(relPath));
    return true;
  } catch {
    return false;
  }
}

export async function ukuranFile(relPath: string): Promise<number | null> {
  try {
    const st = await fs.stat(pathAman(relPath));
    return st.size;
  } catch {
    return null;
  }
}
