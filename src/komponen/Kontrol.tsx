import { fmtWaktu } from "../deck";
import type { Pemutar } from "../deck/use-pemutar";
import type { Adegan } from "../deck/types";

interface Props {
  pemutar: Pemutar;
  adegan: Adegan[];
}

/** Kendali pemutar + scrub timeline. Presentasional. */
export function Kontrol({ pemutar, adegan }: Props) {
  const { waktu, total, main, laju, setLaju, putar, ulang, berikut, sebelumnya, ke, persen } = pemutar;

  return (
    <div className="kaca p-3" data-testid="kontrol">
      {/* Timeline: segmen per adegan, bisa diklik untuk seek */}
      <div className="mb-2 flex gap-1" data-testid="timeline">
        {adegan.map((a) => {
          const span = Math.max(0.001, a.selesai - a.mulai);
          const lebar = (span / Math.max(0.001, total)) * 100;
          const lewat = Math.min(1, Math.max(0, (waktu - a.mulai) / span));
          return (
            <button
              key={a.id}
              type="button"
              title={`${a.badge} (${fmtWaktu(a.mulai)}–${fmtWaktu(a.selesai)})`}
              onClick={() => ke(a.mulai + 0.01)}
              style={{ flexGrow: lebar, flexBasis: 0 }}
              className="h-2 overflow-hidden rounded-full"
              aria-label={`Lompat ke ${a.badge}`}
            >
              <span className="block h-full w-full" style={{ background: "var(--zy-hair)" }}>
                <span
                  className="block h-full"
                  style={{ width: `${lewat * 100}%`, background: a.aksen ?? "var(--zy-blue)" }}
                />
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="tombol" onClick={sebelumnya} aria-label="Adegan sebelumnya">
          ⏮
        </button>
        <button
          type="button"
          className="tombol tombol-utama min-w-[92px]"
          onClick={putar}
          data-testid="tombol-putar"
        >
          {main ? "❙❙ Jeda" : "▶ Putar"}
        </button>
        <button type="button" className="tombol" onClick={berikut} aria-label="Adegan berikutnya">
          ⏭
        </button>
        <button type="button" className="tombol" onClick={ulang} data-testid="tombol-ulang">
          ↻ Ulang
        </button>

        <label className="ml-1 flex items-center gap-1.5">
          <span className="label-mikro">Laju</span>
          <select
            value={laju}
            onChange={(e) => setLaju(Number(e.target.value))}
            className="rounded-md border bg-transparent px-1.5 py-1 font-mono text-[11px]"
            style={{ borderColor: "var(--zy-hair)", color: "var(--zy-ink)" }}
            data-testid="pilih-laju"
          >
            {[0.5, 1, 1.5, 2].map((v) => (
              <option key={v} value={v} style={{ background: "var(--zy-panel)" }}>
                {v}×
              </option>
            ))}
          </select>
        </label>

        <div className="ml-auto flex items-center gap-2 font-mono text-[11px]" style={{ color: "var(--zy-mute)" }}>
          <span data-testid="waktu-sekarang">{fmtWaktu(waktu)}</span>
          <span style={{ color: "var(--zy-micro)" }}>/</span>
          <span>{fmtWaktu(total)}</span>
          <span className="ml-1 hidden sm:inline" style={{ color: "var(--zy-micro)" }}>
            {Math.round(persen)}%
          </span>
        </div>
      </div>

      <input
        type="range"
        min={0}
        max={Math.max(0.1, total)}
        step={0.05}
        value={waktu}
        onChange={(e) => ke(Number(e.target.value))}
        className="mt-2 w-full accent-[var(--zy-blue)]"
        aria-label="Scrub waktu video"
        data-testid="scrub"
      />
    </div>
  );
}
