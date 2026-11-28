import { useEffect, useRef, useState } from "react";

/** Ukur lebar kontainer; dipakai untuk menskalakan panggung 9:16. */
export function useLebar<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [lebar, setLebar] = useState(340);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? 340;
      // Jaga panggung tidak lebih tinggi dari layar: batasi lebar agar 16/9 pas.
      const maks = Math.min(w, Math.round((window.innerHeight - 210) * (9 / 16)));
      setLebar(Math.max(240, maks));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return { ref, lebar };
}
