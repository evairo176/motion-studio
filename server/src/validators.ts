// Tipe & validasi deck. Bentuk ini harus sama dengan src/deck/types.ts di frontend.
import { z } from "zod";

export const blokSchema = z.discriminatedUnion("jenis", [
  z.object({ jenis: z.literal("judul"), teks: z.string().min(1), aksen: z.string().optional(), ikon: z.string().optional() }),
  z.object({
    jenis: z.literal("rumus"),
    teks: z.string().min(1),
    warna: z.enum(["netral", "trik", "jawab", "soal"]).optional(),
  }),
  z.object({ jenis: z.literal("catatan"), teks: z.string().min(1) }),
  z.object({ jenis: z.literal("jebakan"), teks: z.string().min(1) }),
  z.object({ jenis: z.literal("trik"), teks: z.string().min(1) }),
  z.object({ jenis: z.literal("jawaban"), teks: z.string().min(1), label: z.string().optional() }),
  z.object({ jenis: z.literal("chip"), teks: z.string().min(1) }),
]);

export const adeganSchema = z
  .object({
    id: z.string().min(1),
    badge: z.string().min(1),
    mulai: z.number().min(0),
    selesai: z.number().positive(),
    blok: z.array(blokSchema).min(1),
    subtitle: z.string().min(1),
    narasi: z.string().min(1),
    aksen: z.string().optional(),
  })
  .refine((a) => a.selesai > a.mulai, { message: "selesai harus lebih besar dari mulai" });

export const deckSchema = z.object({
  slug: z.string().min(1),
  judul: z.string().min(1),
  deskripsi: z.string().default(""),
  rasio: z.enum(["9:16", "16:9", "1:1"]).default("9:16"),
  platform: z.array(z.string()).default([]),
  adegan: z.array(adeganSchema).min(1),
  caption: z.string().default(""),
  hashtag: z.array(z.string()).default([]),
});

export const buatProjectSchema = z.object({
  slug: z
    .string()
    .min(1)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "slug hanya huruf kecil, angka, dan tanda hubung"),
  title: z.string().min(1).max(160),
  description: z.string().max(600).default(""),
  deck: deckSchema,
  status: z.enum(["draft", "siap", "arsip"]).default("draft"),
});

export const ubahProjectSchema = buatProjectSchema.partial().omit({ slug: true });

export type DeckInput = z.infer<typeof deckSchema>;
