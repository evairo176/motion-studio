// Tipe domain untuk deck video vertikal.
// Semua nilai waktu dalam detik, resolusi kanonis 1080x1920 (9:16).

export type Rasio = "9:16" | "16:9" | "1:1";

/** Blok visual yang bisa ditumpuk di dalam satu adegan. */
export type Blok =
  | { jenis: "judul"; teks: string; aksen?: string; ikon?: string }
  | { jenis: "rumus"; teks: string; warna?: "netral" | "trik" | "jawab" | "soal" }
  | { jenis: "catatan"; teks: string }
  | { jenis: "jebakan"; teks: string }
  | { jenis: "trik"; teks: string }
  | { jenis: "jawaban"; teks: string; label?: string }
  | { jenis: "chip"; teks: string };

export interface Adegan {
  id: string;
  /** Label kecil di bar atas panggung, mis. "SOAL 1 • DERET ANGKA". */
  badge: string;
  /** Detik mulai relatif terhadap awal video. */
  mulai: number;
  /** Detik selesai relatif terhadap awal video. */
  selesai: number;
  blok: Blok[];
  /** Teks subtitle yang tampil di dalam panggung. */
  subtitle: string;
  /** Naskah yang dibacakan TTS; dipakai untuk menghitung kata & durasi VO. */
  narasi: string;
  /** Kode warna aksen adegan; fallback ke tema kalau kosong. */
  aksen?: string;
}

export interface Deck {
  slug: string;
  judul: string;
  deskripsi: string;
  rasio: Rasio;
  platform: string[];
  adegan: Adegan[];
  /** Kalimat penutup untuk caption unggahan. */
  caption: string;
  hashtag: string[];
}

export interface DeckRingkas {
  slug: string;
  judul: string;
  durasi: number;
  jumlahAdegan: number;
  jumlahKata: number;
}
