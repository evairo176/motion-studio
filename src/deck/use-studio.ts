import { useEffect, useMemo, useState } from "react";
import { durasiDeck, jumlahKata, semuaDeck } from "./index";
import { usePemutar } from "./use-pemutar";
import type { Deck } from "./types";

/**
 * Logic utama halaman studio: pilih deck, ukur lebar panggung,
 * dan pemutar waktu. Komponen tidak menyentuh state ini langsung.
 *
 * Sumber deck ada dua:
 * 1. deck bawaan yang di-bundle (semuaDeck)
 * 2. deck dari project di database (dilempar lewat opsi.deckAktif)
 * Yang dari database MENANG, karena itu hasil upload paket konten.
 */
export function useStudio(opsi: { deckAktif?: Deck | null } = {}) {
  const { deckAktif } = opsi;

  // Gabungkan deck DB ke daftar supaya muncul di pemilih deck.
  const daftar = useMemo(() => {
    const bawaan = semuaDeck();
    if (!deckAktif) return bawaan;
    const tanpaDuplikat = bawaan.filter((d) => d.slug !== deckAktif.slug);
    return [deckAktif, ...tanpaDuplikat];
  }, [deckAktif]);

  const [slug, setSlug] = useState(deckAktif?.slug ?? semuaDeck()[0]?.slug ?? "");

  // Saat project yang dipilih berganti, ikuti deck-nya.
  useEffect(() => {
    if (deckAktif?.slug) setSlug(deckAktif.slug);
  }, [deckAktif?.slug]);

  const deck = useMemo(
    () => daftar.find((d) => d.slug === slug) ?? deckAktif ?? daftar[0],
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
