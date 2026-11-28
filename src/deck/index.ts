import { deckCpns } from "./deck-cpns";
import type { Adegan, Deck, DeckRingkas } from "./types";

/** Flip judul mentah "5 SOAL TIU CPNS<br/>LANGGANAN KELUAR" -> struktur. */
export const DAFTAR_DECK: Deck[] = [deckCpns];

export function semuaDeck(): Deck[] {
  return DAFTAR_DECK;
}

export function cariDeck(slug: string): Deck | undefined {
  return DAFTAR_DECK.find((d) => d.slug === slug);
}

export function durasiDeck(deck: Deck): number {
  const akhir = deck.adegan[deck.adegan.length - 1];
  return akhir ? akhir.selesai : 0;
}

export function jumlahKata(adegan: Adegan[]): number {
  return adegan.reduce((n, a) => n + a.narasi.trim().split(/\s+/).filter(Boolean).length, 0);
}

export function ringkasDeck(deck: Deck): DeckRingkas {
  return {
    slug: deck.slug,
    judul: deck.judul,
    durasi: durasiDeck(deck),
    jumlahAdegan: deck.adegan.length,
    jumlahKata: jumlahKata(deck.adegan),
  };
}

export function semuaRingkas(): DeckRingkas[] {
  return DAFTAR_DECK.map(ringkasDeck);
}

/** Detik -> "mm:ss" (atau "m:ss"). */
export function fmtWaktu(detik: number): string {
  const total = Math.max(0, Math.round(detik));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return m > 0 ? `${m}:${String(s).padStart(2, "0")}` : `${s}s`;
}

/** Cari adegan yang aktif pada detik ke-t. */
export function adeganPada(adegan: Adegan[], t: number): Adegan | undefined {
  return adegan.find((a) => t >= a.mulai && t < a.selesai) ?? adegan[adegan.length - 1];
}

/** Progres adegan (0..1) pada detik ke-t, untuk animasi masuk teks. */
export function progresAdegan(a: Adegan, t: number): number {
  const span = Math.max(0.001, a.selesai - a.mulai);
  return Math.min(1, Math.max(0, (t - a.mulai) / span));
}
