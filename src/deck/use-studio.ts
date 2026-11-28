import { useEffect, useMemo, useState } from "react";
import { cariDeck, durasiDeck, jumlahKata, semuaDeck } from "./index";
import { usePemutar } from "./use-pemutar";

/**
 * Logic utama halaman studio: pilih deck, ukur lebar panggung,
 * dan pemutar waktu. Komponen tidak menyentuh state ini langsung.
 */
export function useStudio() {
  const [slug, setSlug] = useState(semuaDeck()[0]?.slug ?? "");
  const deck = useMemo(() => cariDeck(slug) ?? semuaDeck()[0], [slug]);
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
    daftar: semuaDeck(),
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
