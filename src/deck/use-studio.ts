import { useEffect, useMemo, useState } from "react";
import { durasiDeck, jumlahKata } from "./index";
import { usePemutar } from "./use-pemutar";
import type { Deck } from "./types";

/** Deck kosong: dipakai saat belum ada project dipilih. */
export const DECK_KOSONG: Deck = {
  slug: "",
  judul: "Belum ada project",
  deskripsi: "",
  rasio: "9:16",
  platform: [],
  adegan: [],
  caption: "",
  hashtag: [],
};

/**
 * Logic utama halaman studio: pilih deck, ukur lebar panggung,
 * dan pemutar waktu. Komponen tidak menyentuh state ini langsung.
 *
 * Sumber deck HANYA dari project di database. Deck tidak lagi di-bundle
 * di frontend supaya preview tidak menampilkan konten hantu saat project
 * sudah dihapus semua.
 */
export function useStudio(opsi: { deckAktif?: Deck | null } = {}) {
  const { deckAktif } = opsi;

  // Daftar deck = hanya project yang benar-benar ada di DB.
  const daftar = useMemo(() => (deckAktif ? [deckAktif] : []), [deckAktif]);

  const [slug, setSlug] = useState(deckAktif?.slug ?? "");

  // Saat project yang dipilih berganti, ikuti deck-nya.
  useEffect(() => {
    setSlug(deckAktif?.slug ?? "");
  }, [deckAktif?.slug]);

  const deck = useMemo(
    () => daftar.find((d) => d.slug === slug) ?? deckAktif ?? DECK_KOSONG,
    [slug, daftar, deckAktif]
  );

  const pemutar = usePemutar(deck);

  // Tema terang/gelap: default gelap, pilihan disimpan.
  const [tema, setTema] = useState<"dark" | "light">(() => {
    const t = localStorage.getItem("motion-studio-tema");
    return t === "light" ? "light" : "dark";
  });

  useEffect(() => {
    document.documentElement.dataset.theme = tema;
    localStorage.setItem("motion-studio-tema", tema);
  }, [tema]);

  const putarTema = () => setTema((t) => (t === "dark" ? "light" : "dark"));

  return {
    daftar,
    deck,
    adaDeck: daftar.length > 0,
    slug,
    setSlug,
    pemutar,
    total: durasiDeck(deck),
    kata: jumlahKata(deck.adegan),
    tema,
    putarTema,
  };
}

export type Studio = ReturnType<typeof useStudio>;
