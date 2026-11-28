import type { Adegan } from "../deck/types";
import { BlokAdegan } from "./BlokAdegan";

interface Props {
  adegan: Adegan | undefined;
  /** Lebar panggung dalam px; semua ukuran teks diskalakan dari 380px kanonis. */
  lebar: number;
  /** Kunci berubah tiap ganti adegan supaya animasi masuk jalan ulang. */
  kunci: string;
}

const LEBAR_KANONIS = 380;

/** Panggung 9:16. Presentasional: hanya merender adegan yang diberikan. */
export function Panggung({ adegan, lebar, kunci }: Props) {
  const skala = lebar / LEBAR_KANONIS;

  return (
    <div
      className="panggung relative isolate overflow-hidden rounded-[26px]"
      style={{
        width: lebar,
        height: (lebar * 16) / 9,
        background: "radial-gradient(circle at 50% 0%, #1e293b 0%, #0b1120 72%)",
        boxShadow: "0 24px 60px rgba(0,0,0,0.62), 0 0 0 1px rgba(255,255,255,0.07)",
      }}
      data-testid="panggung"
    >
      {/* Aksen adegan: garis atas tipis, bukan progress bar persen */}
      <div
        style={{
          position: "absolute",
          inset: "0 0 auto 0",
          height: `${(3 * skala).toFixed(2)}px`,
          background: adegan?.aksen ?? "var(--zy-blue)",
          opacity: 0.9,
        }}
      />

      {/* Badge bar atas */}
      <div
        className="flex items-center justify-between"
        style={{ padding: `${(14 * skala).toFixed(2)}px ${(18 * skala).toFixed(2)}px 0` }}
      >
        <span
          className="truncate font-mono uppercase"
          style={{
            fontSize: `${(10 * skala).toFixed(2)}px`,
            letterSpacing: "0.14em",
            color: "var(--zy-mute)",
            maxWidth: "74%",
          }}
          data-testid="badge-adegan"
        >
          {adegan?.badge ?? ""}
        </span>
        <span className="flex items-center gap-1" aria-hidden>
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              style={{
                width: `${(5 * skala).toFixed(2)}px`,
                height: `${(5 * skala).toFixed(2)}px`,
                borderRadius: 999,
                background: adegan?.aksen ?? "var(--zy-blue)",
                opacity: 0.35 + i * 0.22,
              }}
            />
          ))}
        </span>
      </div>

      <div
        key={kunci}
        className="masuk flex flex-col items-center justify-center"
        style={{
          position: "absolute",
          inset: `${(52 * skala).toFixed(2)}px ${(22 * skala).toFixed(2)}px ${(96 * skala).toFixed(2)}px`,
          gap: `${(14 * skala).toFixed(2)}px`,
        }}
        data-testid="isi-adegan"
      >
        {adegan?.blok.map((b, i) => <BlokAdegan key={i} blok={b} skala={skala} />)}
      </div>

      {/* Subtitle: selalu di dalam panggung, tidak menutupi blok utama */}
      <div
        style={{
          position: "absolute",
          left: `${(18 * skala).toFixed(2)}px`,
          right: `${(18 * skala).toFixed(2)}px`,
          bottom: `${(20 * skala).toFixed(2)}px`,
        }}
      >
        <div
          style={{
            fontSize: `${(13 * skala).toFixed(2)}px`,
            lineHeight: 1.45,
            textAlign: "center",
            color: "rgba(248,250,252,0.92)",
            background: "rgba(2,6,23,0.72)",
            border: `${(1 * skala).toFixed(2)}px solid rgba(148,163,184,0.24)`,
            borderRadius: `${(12 * skala).toFixed(2)}px`,
            padding: `${(8 * skala).toFixed(2)}px ${(12 * skala).toFixed(2)}px`,
          }}
          data-testid="subtitle"
        >
          {adegan?.subtitle ?? ""}
        </div>
      </div>
    </div>
  );
}
