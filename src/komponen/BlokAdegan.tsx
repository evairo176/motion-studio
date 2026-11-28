import type { Blok } from "../deck/types";

export const WARNA_BLOK: Record<string, { fg: string; bg: string; garis: string }> = {
  netral: { fg: "var(--zy-ink)", bg: "rgba(148,163,184,0.08)", garis: "rgba(148,163,184,0.28)" },
  soal: { fg: "var(--zy-ink)", bg: "rgba(59,130,246,0.10)", garis: "rgba(59,130,246,0.42)" },
  trik: { fg: "var(--zy-cyan)", bg: "rgba(56,189,248,0.10)", garis: "rgba(56,189,248,0.40)" },
  jawab: { fg: "var(--zy-ok)", bg: "rgba(16,185,129,0.12)", garis: "rgba(16,185,129,0.42)" },
};

/** Satu blok visual di dalam panggung. Murni presentasional. */
export function BlokAdegan({ blok, skala }: { blok: Blok; skala: number }) {
  const px = (n: number) => `${(n * skala).toFixed(2)}px`;

  if (blok.jenis === "judul") {
    return (
      <div className="text-center" style={{ lineHeight: 1.05 }}>
        <div style={{ fontWeight: 800, fontSize: px(52), letterSpacing: "-0.02em" }}>{blok.teks}</div>
        {blok.aksen ? (
          <div style={{ fontWeight: 800, fontSize: px(52), color: "var(--zy-amber)", letterSpacing: "-0.02em" }}>{blok.aksen}</div>
        ) : null}
      </div>
    );
  }

  if (blok.jenis === "catatan") {
    return (
      <div style={{ fontSize: px(20), color: "var(--zy-mute)", lineHeight: 1.35, textAlign: "center" }}>{blok.teks}</div>
    );
  }

  if (blok.jenis === "jebakan") {
    return (
      <div
        style={{
          fontSize: px(19),
          fontWeight: 600,
          color: "var(--zy-bad)",
          textDecoration: "line-through",
          textDecorationThickness: px(2),
          textAlign: "center",
        }}
      >
        {blok.teks}
      </div>
    );
  }

  if (blok.jenis === "trik") {
    const w = WARNA_BLOK.trik;
    return (
      <div
        className="whitespace-pre-line text-center"
        style={{
          fontSize: px(21),
          fontWeight: 600,
          color: w.fg,
          background: w.bg,
          border: `${px(1)} solid ${w.garis}`,
          borderRadius: px(14),
          padding: `${px(12)} ${px(16)}`,
          lineHeight: 1.4,
        }}
      >
        {blok.teks}
      </div>
    );
  }

  if (blok.jenis === "jawaban") {
    const w = WARNA_BLOK.jawab;
    return (
      <div
        className="text-center"
        style={{
          fontSize: px(24),
          fontWeight: 800,
          color: w.fg,
          background: w.bg,
          border: `${px(1)} solid ${w.garis}`,
          borderRadius: px(14),
          padding: `${px(12)} ${px(16)}`,
          lineHeight: 1.35,
        }}
      >
        {blok.teks}
      </div>
    );
  }

  if (blok.jenis === "chip") {
    return (
      <div
        className="inline-block text-center"
        style={{
          fontSize: px(15),
          fontWeight: 600,
          color: "var(--zy-mute)",
          border: `${px(1)} solid var(--zy-hair)`,
          borderRadius: px(999),
          padding: `${px(5)} ${px(14)}`,
        }}
      >
        {blok.teks}
      </div>
    );
  }

  // rumus
  const w = WARNA_BLOK[blok.warna ?? "netral"] ?? WARNA_BLOK.netral;
  const besar = blok.warna === "soal";
  return (
    <div
      className="whitespace-pre-line text-center"
      style={{
        fontSize: px(besar ? 34 : 26),
        fontWeight: besar ? 800 : 700,
        fontFamily: "'JetBrains Mono', ui-monospace, monospace",
        color: w.fg,
        background: w.bg,
        border: `${px(1)} solid ${w.garis}`,
        borderRadius: px(16),
        padding: `${px(16)} ${px(18)}`,
        lineHeight: 1.25,
      }}
    >
      {blok.teks}
    </div>
  );
}
