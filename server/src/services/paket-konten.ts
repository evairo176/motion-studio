/**
 * Konversi paket konten (zip berisi voice/script.json) menjadi deck motion-studio.
 *
 * Paket hanya membawa teks TTS + caption per beat; tidak ada info visual.
 * Jadi tiap beat dipetakan ke satu adegan dengan blok teks hasil pecah caption:
 * angka/rumus jadi blok "sorot", sisanya narasi biasa. Timing dari duration_sec.
 */

// Tipe minimal, mirror dari src/deck/types.ts di FE. Server tidak mengimpor FE.
// Jenis blok harus cocok dengan blokSchema di validators.ts.
type Blok =
  | { jenis: "judul"; teks: string; aksen?: string; ikon?: string }
  | { jenis: "rumus"; teks: string; warna?: "netral" | "trik" | "jawab" | "soal" }
  | { jenis: "catatan"; teks: string }
  | { jenis: "jebakan"; teks: string }
  | { jenis: "trik"; teks: string }
  | { jenis: "jawaban"; teks: string; label?: string }
  | { jenis: "chip"; teks: string };

interface Adegan {
  id: string;
  badge: string;
  narasi: string;
  subtitle: string;
  blok: Blok[];
  mulai: number;
  selesai: number;
}

export interface BeatPaket {
  id?: string;
  duration_sec?: number | string;
  tts?: string;
  caption?: string;
}

export interface ScriptPaket {
  title?: string;
  topic?: string;
  total_estimated_sec?: number;
  beats?: BeatPaket[];
}

export interface DeckHasil {
  slug: string;
  judul: string;
  deskripsi: string;
  rasio: "9:16" | "16:9" | "1:1";
  platform: string[];
  caption: string;
  hashtag: string[];
  adegan: Adegan[];
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "paket-konten";

/**
 * Pecah caption jadi blok visual. Baris yang memuat angka atau operator
 * dijadikan blok "sorot" supaya menonjol di layar; sisanya jadi narasi.
 */
function blokDariCaption(caption: string, tts: string, urutan: number): Blok[] {
  const blok: Blok[] = [];

  if (urutan === 0) {
    // Beat pembuka: judul besar, caption jadi subjudul.
    blok.push({ jenis: "judul", teks: caption.slice(0, 44) || tts.slice(0, 44) });
    if (tts) blok.push({ jenis: "catatan", teks: tts.slice(0, 120) });
    return blok;
  }

  // Rumus/angka menonjol kalau ada pola hitungan.
  const polaHitung = caption.match(/[=×÷+\-]\s*[\d.,]+|\d+\s*[×÷]\s*\d+/);
  if (polaHitung) {
    blok.push({ jenis: "rumus", teks: polaHitung[0].trim(), warna: "trik" });
  }

  const bersih = caption.replace(polaHitung?.[0] ?? "", "").replace(/^[\s.,:;→-]+/, "").trim();
  if (bersih) blok.push({ jenis: "catatan", teks: bersih.slice(0, 150) });
  if (!blok.length) blok.push({ jenis: "catatan", teks: caption.slice(0, 150) });

  return blok;
}

/**
 * Ambil voice/script.json dari buffer zip tanpa menulis ke disk.
 * Pakai `unzip -p` (streaming ke stdout) supaya tidak menambah dependency
 * npm dan tidak perlu ekstrak seluruh arsip. `unzip` sudah ada di sistem.
 */
export async function bacaScriptDariZip(buffer: Buffer): Promise<ScriptPaket | null> {
  const { execFile } = await import("node:child_process");
  const { writeFile, rm } = await import("node:fs/promises");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { randomUUID } = await import("node:crypto");

  const tmp = join(tmpdir(), `paket-${randomUUID()}.zip`);
  await writeFile(tmp, buffer);

  const jalankan = (arg: string[]) =>
    new Promise<string>((resolve) => {
      execFile("unzip", arg, { maxBuffer: 8 * 1024 * 1024 }, (err, stdout) => {
        resolve(err ? "" : stdout);
      });
    });

  try {
    // Cari nama entri script.json (bisa berada di subdirektori).
    const daftar = await jalankan(["-Z1", tmp]);
    if (!daftar) return null;
    const kandidat =
      daftar
        .split("\n")
        .map((s) => s.trim())
        .find((s) => s.endsWith("script.json")) ??
      daftar
        .split("\n")
        .map((s) => s.trim())
        .find((s) => s.endsWith(".json"));
    if (!kandidat) return null;

    const isi = await jalankan(["-p", tmp, kandidat]);
    if (!isi) return null;
    return JSON.parse(isi) as ScriptPaket;
  } catch {
    return null;
  } finally {
    await rm(tmp, { force: true });
  }
}

export function deckDariPaket(script: ScriptPaket, namaPaket = ""): DeckHasil {
  const beats = Array.isArray(script.beats) ? script.beats : [];
  if (!beats.length) throw new Error("script.json tidak punya beats");

  let kursor = 0;
  const adegan: Adegan[] = beats.map((b, i) => {
    const durasi = Number(b.duration_sec ?? 0) || 6;
    const mulai = Number(kursor.toFixed(2));
    const selesai = Number((kursor + durasi).toFixed(2));
    kursor = selesai;

    const caption = (b.caption ?? "").trim();
    const tts = (b.tts ?? "").trim();

    return {
      id: b.id ?? `b${i}`,
      badge: `BAGIAN ${i + 1} • ${Math.round(durasi)} DETIK`,
      narasi: tts || caption,
      subtitle: caption || tts.slice(0, 120),
      blok: blokDariCaption(caption, tts, i),
      mulai,
      selesai,
    } as Adegan;
  });

  const judul = (script.title ?? "").trim() || namaPaket || "Paket konten";
  const hashtagDari = (script.topic ?? "")
    .toLowerCase()
    .match(/#?\w+/g)
    ?.filter((w) => w.length > 3)
    .slice(0, 6)
    .map((w) => `#${w.replace(/^#/, "")}`) ?? [];

  return {
    slug: slugify(namaPaket || judul),
    judul,
    deskripsi: (script.topic ?? "").slice(0, 220),
    rasio: "9:16",
    platform: ["TikTok", "YouTube Shorts", "Instagram Reels"],
    caption: judul,
    hashtag: hashtagDari,
    adegan,
  };
}
