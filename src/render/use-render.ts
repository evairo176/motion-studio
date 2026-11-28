// Logic render: minta job, ikuti progress lewat SSE, simpan status terakhir.
// Komponen tidak boleh tahu soal fetch/EventSource - semua di sini.
import { useCallback, useEffect, useRef, useState } from "react";
import { api, type RenderDto } from "../api/client";

export interface StatusRender {
  render: RenderDto | null;
  meminta: boolean;
  galat: string | null;
}

export function useRender(projectId: string | null, saatSelesai?: () => void) {
  const [render, setRender] = useState<RenderDto | null>(null);
  const [meminta, setMeminta] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const esRef = useRef<EventSource | null>(null);
  const selesaiRef = useRef(saatSelesai);
  selesaiRef.current = saatSelesai;

  const tutupAliran = useCallback(() => {
    esRef.current?.close();
    esRef.current = null;
  }, []);

  // Ikuti progress job lewat SSE. Server menutup aliran sendiri saat job final.
  const ikuti = useCallback(
    (id: string) => {
      tutupAliran();
      const es = new EventSource(`/api/renders/${id}/events`);
      esRef.current = es;

      const perbarui = (r: RenderDto) => {
        setRender(r);
        if (r.status === "selesai" || r.status === "gagal") {
          tutupAliran();
          setMeminta(false);
          if (r.status === "gagal") setGalat(r.message ?? "Render gagal");
          if (r.status === "selesai") selesaiRef.current?.();
        }
      };

      es.onmessage = (ev) => {
        try {
          perbarui(JSON.parse(ev.data) as RenderDto);
        } catch {
          // frame SSE rusak: abaikan, frame berikutnya membawa status penuh
        }
      };
      // Kalau koneksi putus (server restart), jatuh ke polling sekali.
      es.onerror = () => {
        tutupAliran();
        void api
          .statusRender(id)
          .then(perbarui)
          .catch(() => setMeminta(false));
      };
    },
    [tutupAliran]
  );

  const mulai = useCallback(async () => {
    if (!projectId || meminta) return;
    setMeminta(true);
    setGalat(null);
    try {
      const r = await api.mintaRender(projectId);
      setRender(r);
      if (r.status === "selesai" || r.status === "gagal") {
        setMeminta(false);
        if (r.status === "gagal") setGalat(r.message ?? "Render gagal");
        return;
      }
      ikuti(r.id);
    } catch (e) {
      setGalat(e instanceof Error ? e.message : "Gagal meminta render");
      setMeminta(false);
    }
  }, [projectId, meminta, ikuti]);

  // Bersihkan EventSource saat unmount atau project berganti.
  useEffect(() => {
    setRender(null);
    setGalat(null);
    return tutupAliran;
  }, [projectId, tutupAliran]);

  return { render, meminta, galat, mulai } satisfies StatusRender & { mulai: () => Promise<void> };
}
