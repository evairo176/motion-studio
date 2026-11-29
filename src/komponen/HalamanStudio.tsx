import { useEffect } from "react";
import type { Studio } from "../deck/use-studio";
import type { ProjectApi } from "../deck/use-project";
import { fmtWaktu } from "../deck";
import { DaftarAdegan } from "./DaftarAdegan";
import { Kontrol } from "./Kontrol";
import { Panggung } from "./Panggung";
import { PanelDetail } from "./PanelDetail";
import { PanelProject } from "./PanelProject";
import { useLebar } from "./use-lebar";

/** Halaman studio. Presentasional: seluruh state datang dari useStudio(). */
export function HalamanStudio({ studio, proyek }: { studio: Studio; proyek: ProjectApi }) {
  const { deck, daftar, adaDeck, slug, setSlug, pemutar, total, kata, tema, putarTema } = studio;
  const { ref, lebar } = useLebar<HTMLDivElement>();

  useEffect(() => {
    document.title = `${deck.judul} — Motion Studio`;
  }, [deck.judul]);

  const aktif = pemutar.aktif;
  const indeks = pemutar.indeksAktif;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur"
        style={{ borderColor: "var(--zy-hair)", background: "color-mix(in srgb, var(--zy-canvas) 88%, transparent)" }}
      >
        <div className="mx-auto flex max-w-[1280px] items-center gap-3 px-4 py-2.5">
          <div
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg font-mono text-[13px] font-bold"
            style={{ background: "var(--zy-blue)", color: "#fff" }}
            aria-hidden
          >
            M
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-[13px] font-semibold leading-tight">Motion Studio</h1>
            <p className="label-mikro truncate">builder video vertikal · motion.evairo.fun</p>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <select
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="max-w-[200px] rounded-lg border bg-transparent px-2 py-1.5 text-[12px]"
              style={{ borderColor: "var(--zy-hair)", background: "var(--zy-elev)", color: "var(--zy-ink)" }}
              aria-label="Pilih deck"
              data-testid="pilih-deck"
              disabled={!adaDeck}
            >
              {adaDeck ? (
                daftar.map((d) => (
                  <option key={d.slug} value={d.slug} style={{ background: "var(--zy-panel)" }}>
                    {d.judul}
                  </option>
                ))
              ) : (
                <option value="">belum ada project</option>
              )}
            </select>
            <button type="button" className="tombol" onClick={putarTema} aria-label="Ganti tema">
              {tema === "dark" ? "☀" : "☾"}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1280px] gap-4 px-4 py-4 lg:grid-cols-[268px_minmax(0,1fr)_312px]">
        {/* Kolom kiri: daftar adegan */}
        <section className="order-2 min-w-0 lg:order-1">
          <div className="kaca p-3">
            <div className="mb-2 flex items-baseline justify-between">
              <span className="label-mikro">Adegan</span>
              <span className="font-mono text-[10px]" style={{ color: "var(--zy-micro)" }}>
                {deck.adegan.length} · {fmtWaktu(total)}
              </span>
            </div>
            <DaftarAdegan adegan={deck.adegan} aktifId={aktif?.id} onPilih={pemutar.keAdegan} />
          </div>
        </section>

        {/* Tengah: panggung + kontrol */}
        <section className="order-1 flex min-w-0 flex-col items-center gap-3 lg:order-2">
          <div ref={ref} className="flex w-full justify-center">
            {adaDeck && aktif ? (
              <Panggung adegan={aktif} lebar={lebar} kunci={`${aktif?.id ?? "kosong"}-${tema}`} />
            ) : (
              <div
                className="kaca grid w-full place-items-center px-6 py-16 text-center"
                data-testid="panggung-kosong"
              >
                <div>
                  <div className="mb-2 font-mono text-[11px]" style={{ color: "var(--zy-micro)" }}>
                    PANGGUNG KOSONG
                  </div>
                  <p className="text-[13px] font-medium">Belum ada project terbuka</p>
                  <p className="mt-1 text-[11px] leading-relaxed" style={{ color: "var(--zy-mute)" }}>
                    Unggah paket konten (.zip) lewat panel kanan untuk membuat project dan mengisi preview.
                  </p>
                </div>
              </div>
            )}
          </div>
          <div className="w-full">
            <Kontrol pemutar={pemutar} adegan={deck.adegan} />
          </div>
          <p className="max-w-[560px] text-center text-[11px] leading-relaxed" style={{ color: "var(--zy-micro)" }}>
            Spasi untuk putar/jeda, panah kiri-kanan untuk pindah adegan. Adegan aktif:{" "}
            <span style={{ color: "var(--zy-mute)" }}>
              {String(indeks + 1).padStart(2, "0")} / {String(deck.adegan.length).padStart(2, "0")}
            </span>
          </p>
        </section>

        {/* Kolom kanan: detail + info deck */}
        <section className="order-3 min-w-0">
          <PanelProject proyek={proyek} />

          <div className="kaca mt-3 p-3">
            <div className="mb-2 flex items-baseline justify-between">
              <span className="label-mikro">Detail adegan</span>
              <span className="font-mono text-[10px]" style={{ color: "var(--zy-micro)" }}>
                {aktif ? fmtWaktu(aktif.selesai - aktif.mulai) : "-"}
              </span>
            </div>
            <PanelDetail adegan={aktif} caption={deck.caption} hashtag={deck.hashtag} />
          </div>

          <div className="kaca mt-3 p-3">
            <div className="label-mikro">Ringkasan deck</div>
            <dl className="mt-2 grid grid-cols-2 gap-2 text-[12px]">
              <div>
                <dt className="font-mono text-[10px]" style={{ color: "var(--zy-micro)" }}>
                  Durasi
                </dt>
                <dd className="font-semibold">{fmtWaktu(total)}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px]" style={{ color: "var(--zy-micro)" }}>
                  Kata narasi
                </dt>
                <dd className="font-semibold">{kata}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px]" style={{ color: "var(--zy-micro)" }}>
                  Rasio
                </dt>
                <dd className="font-semibold">{deck.rasio}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px]" style={{ color: "var(--zy-micro)" }}>
                  Adegan
                </dt>
                <dd className="font-semibold">{deck.adegan.length}</dd>
              </div>
            </dl>
            <div className="mt-2 flex flex-wrap gap-1">
              {deck.platform.map((p) => (
                <span
                  key={p}
                  className="rounded-md border px-1.5 py-0.5 font-mono text-[10px]"
                  style={{ borderColor: "var(--zy-hair)", color: "var(--zy-mute)" }}
                >
                  {p}
                </span>
              ))}
            </div>
            <p className="mt-2 text-[11px] leading-relaxed" style={{ color: "var(--zy-micro)" }}>
              {deck.deskripsi}
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
