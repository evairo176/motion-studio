import type { Adegan } from "../deck/types";
import { fmtWaktu } from "../deck";

interface Props {
  adegan: Adegan[];
  aktifId?: string;
  onPilih: (id: string) => void;
}

/** Daftar adegan: nomor, label, rentang waktu, jumlah kata narasi. */
export function DaftarAdegan({ adegan, aktifId, onPilih }: Props) {
  return (
    <ul className="flex flex-col gap-1.5" data-testid="daftar-adegan">
      {adegan.map((a, i) => {
        const aktif = a.id === aktifId;
        const kata = a.narasi.trim().split(/\s+/).filter(Boolean).length;
        return (
          <li key={a.id}>
            <button
              type="button"
              onClick={() => onPilih(a.id)}
              aria-current={aktif ? "true" : undefined}
              data-testid={`adegan-${a.id}`}
              className="w-full rounded-xl border px-3 py-2 text-left transition-colors"
              style={{
                borderColor: aktif ? (a.aksen ?? "var(--zy-blue)") : "var(--zy-hair)",
                background: aktif ? "rgba(59,130,246,0.10)" : "transparent",
              }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="grid shrink-0 place-items-center rounded-md font-mono text-[10px] font-semibold"
                  style={{
                    width: 22,
                    height: 22,
                    background: aktif ? (a.aksen ?? "var(--zy-blue)") : "var(--zy-elev)",
                    color: aktif ? "#06101f" : "var(--zy-mute)",
                  }}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1 truncate text-[12px] font-medium">{a.badge}</span>
                <span className="shrink-0 font-mono text-[10px]" style={{ color: "var(--zy-micro)" }}>
                  {fmtWaktu(a.selesai - a.mulai)}
                </span>
              </div>
              <div className="mt-1 flex items-center gap-2 pl-7">
                <span className="truncate font-mono text-[10px]" style={{ color: "var(--zy-micro)" }}>
                  {fmtWaktu(a.mulai)}–{fmtWaktu(a.selesai)}
                </span>
                <span className="font-mono text-[10px]" style={{ color: "var(--zy-micro)" }}>
                  · {kata} kata
                </span>
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
