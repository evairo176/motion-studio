import { useCallback, useEffect, useRef, useState } from "react";
import { adeganPada, durasiDeck } from "./index";
import type { Deck } from "./types";

/**
 * Logic pemutar deck: waktu, play/pause, seek, pilih adegan.
 * Komponen hanya merender hasil hook ini.
 */
export function usePemutar(deck: Deck) {
  const total = durasiDeck(deck);
  const [waktu, setWaktu] = useState(0);
  const [main, setMain] = useState(false);
  const [laju, setLaju] = useState(1);
  const frameRef = useRef<number | null>(null);
  const terakhirRef = useRef<number>(0);

  // Loop rAF: satu sumber waktu, tidak ada setInterval yang drift.
  useEffect(() => {
    if (!main) return;
    terakhirRef.current = performance.now();

    const langkah = (now: number) => {
      const delta = ((now - terakhirRef.current) / 1000) * laju;
      terakhirRef.current = now;
      setWaktu((w) => {
        const next = w + delta;
        if (next >= total) {
          setMain(false);
          return total;
        }
        return next;
      });
      frameRef.current = requestAnimationFrame(langkah);
    };

    frameRef.current = requestAnimationFrame(langkah);
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    };
  }, [main, laju, total]);

  const putar = useCallback(() => {
    setWaktu((w) => (w >= total ? 0 : w));
    setMain((m) => !m);
  }, [total]);

  const ke = useCallback(
    (detik: number) => {
      setWaktu(Math.min(total, Math.max(0, detik)));
    },
    [total]
  );

  const keAdegan = useCallback(
    (id: string) => {
      const a = deck.adegan.find((x) => x.id === id);
      if (a) {
        setWaktu(a.mulai);
        setMain(false);
      }
    },
    [deck.adegan]
  );

  const ulang = useCallback(() => {
    setWaktu(0);
    setMain(false);
  }, []);

  const aktif = adeganPada(deck.adegan, waktu);
  const indeksAktif = aktif ? deck.adegan.findIndex((a) => a.id === aktif.id) : 0;

  const berikut = useCallback(() => {
    const next = deck.adegan[indeksAktif + 1];
    if (next) keAdegan(next.id);
  }, [deck.adegan, indeksAktif, keAdegan]);

  const sebelumnya = useCallback(() => {
    const prev = deck.adegan[indeksAktif - 1];
    if (prev) keAdegan(prev.id);
  }, [deck.adegan, indeksAktif, keAdegan]);

  // Spasi = play/pause, panah = geser adegan. Abaikan saat fokus di input.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)) return;
      if (e.code === "Space") {
        e.preventDefault();
        putar();
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        berikut();
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        sebelumnya();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [putar, berikut, sebelumnya]);

  return {
    waktu,
    total,
    main,
    laju,
    setLaju,
    putar,
    ke,
    ulang,
    keAdegan,
    berikut,
    sebelumnya,
    aktif,
    indeksAktif,
    persen: total > 0 ? (waktu / total) * 100 : 0,
  };
}

export type Pemutar = ReturnType<typeof usePemutar>;
