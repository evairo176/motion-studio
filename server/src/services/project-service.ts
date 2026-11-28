import { prisma } from "../db.js";
import { hapusFile, hapusFolderProject } from "../storage.js";
import type { DeckInput } from "../validators.js";

export class KonflikError extends Error {}
export class TidakAdaError extends Error {}

export async function daftarProject() {
  return prisma.project.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      slug: true,
      title: true,
      description: true,
      ratio: true,
      status: true,
      platforms: true,
      createdAt: true,
      updatedAt: true,
      _count: { select: { assets: true, renders: true } },
    },
  });
}

export async function detailProject(id: string) {
  const p = await prisma.project.findUnique({
    where: { id },
    include: { assets: { orderBy: { createdAt: "desc" } }, renders: { orderBy: { createdAt: "desc" } } },
  });
  if (!p) throw new TidakAdaError(`project ${id} tidak ditemukan`);
  return p;
}

interface BuatInput {
  slug: string;
  title: string;
  description: string;
  deck: DeckInput;
  status: string;
}

export async function buatProject(input: BuatInput) {
  const ada = await prisma.project.findUnique({ where: { slug: input.slug }, select: { id: true } });
  if (ada) throw new KonflikError(`slug "${input.slug}" sudah dipakai`);

  return prisma.project.create({
    data: {
      slug: input.slug,
      title: input.title,
      description: input.description,
      ratio: input.deck.rasio,
      platforms: input.deck.platform,
      caption: input.deck.caption,
      hashtags: input.deck.hashtag,
      deck: input.deck as unknown as object,
      status: input.status,
    },
  });
}

interface UbahInput {
  title?: string;
  description?: string;
  deck?: DeckInput;
  status?: string;
}

export async function ubahProject(id: string, input: UbahInput) {
  await detailProject(id); // memastikan ada
  return prisma.project.update({
    where: { id },
    data: {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(input.deck
        ? {
            deck: input.deck as unknown as object,
            ratio: input.deck.rasio,
            platforms: input.deck.platform,
            caption: input.deck.caption,
            hashtags: input.deck.hashtag,
          }
        : {}),
    },
  });
}

/**
 * Hapus project beserta SEMUA yang mengikat:
 *  1. baris Asset & Render (cascade lewat FK)
 *  2. folder storage/<projectId> di disk
 * Urutan: disk dulu baru DB? Tidak - DB dulu supaya tidak ada baris menggantung
 * ke file yang sudah hilang. Kalau unlink gagal, baris tetap terhapus dan
 * sisa file dilaporkan lewat field `sisaFile`.
 */
export async function hapusProject(id: string) {
  const p = await prisma.project.findUnique({
    where: { id },
    select: { id: true, slug: true, _count: { select: { assets: true, renders: true } } },
  });
  if (!p) throw new TidakAdaError(`project ${id} tidak ditemukan`);

  const jumlahBaris = await prisma.$transaction(async (tx) => {
    const assets = await tx.asset.deleteMany({ where: { projectId: id } });
    const renders = await tx.render.deleteMany({ where: { projectId: id } });
    await tx.project.delete({ where: { id } });
    return { assets: assets.count, renders: renders.count };
  });

  const fileTerhapus = await hapusFolderProject(id);

  return {
    id: p.id,
    slug: p.slug,
    dihapus: { project: 1, assets: jumlahBaris.assets, renders: jumlahBaris.renders, file: fileTerhapus },
  };
}

export async function tambahAsset(projectId: string, data: { kind: string; relPath: string; fileName: string; mimeType: string; size: number }) {
  await detailProject(projectId);
  return prisma.asset.create({ data: { projectId, ...data } });
}

/** Hapus satu asset: baris DB dulu, lalu file di disk. */
export async function hapusAsset(projectId: string, assetId: string) {
  const a = await prisma.asset.findFirst({ where: { id: assetId, projectId } });
  if (!a) throw new TidakAdaError(`asset ${assetId} tidak ditemukan di project ini`);

  await prisma.asset.delete({ where: { id: a.id } });
  const fileTerhapus = await hapusFile(a.relPath);
  return { id: a.id, relPath: a.relPath, fileTerhapus };
}
