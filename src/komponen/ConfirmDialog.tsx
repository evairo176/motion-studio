import { useEffect, useRef } from "react";

interface Props {
  buka: boolean;
  judul: string;
  deskripsi: string;
  labelKonfirmasi?: string;
  bahaya?: boolean;
  onKonfirmasi: () => void;
  onBatal: () => void;
}

/** Dialog konfirmasi (pola shadcn AlertDialog). Tidak pakai window.confirm. */
export function ConfirmDialog({
  buka,
  judul,
  deskripsi,
  labelKonfirmasi = "Hapus",
  bahaya = true,
  onKonfirmasi,
  onBatal,
}: Props) {
  const refBatal = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!buka) return;
    refBatal.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onBatal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [buka, onBatal]);

  if (!buka) return null;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center p-4"
      style={{ background: "rgba(2,6,23,0.68)", backdropFilter: "blur(6px)" }}
      role="presentation"
      onClick={onBatal}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="judul-konfirmasi"
        className="w-full max-w-[380px] rounded-2xl border p-4"
        style={{ borderColor: "var(--zy-hair)", background: "var(--zy-panel)" }}
        onClick={(e) => e.stopPropagation()}
        data-testid="dialog-konfirmasi"
      >
        <h2 id="judul-konfirmasi" className="text-[14px] font-semibold">
          {judul}
        </h2>
        <p className="mt-1.5 text-[12px] leading-relaxed" style={{ color: "var(--zy-mute)" }}>
          {deskripsi}
        </p>
        <div className="mt-3 flex justify-end gap-2">
          <button ref={refBatal} type="button" className="tombol" onClick={onBatal} data-testid="batal-hapus">
            Batal
          </button>
          <button
            type="button"
            className="tombol"
            style={bahaya ? { background: "var(--zy-bad)", borderColor: "transparent", color: "#fff" } : undefined}
            onClick={onKonfirmasi}
            data-testid="konfirmasi-hapus"
          >
            {labelKonfirmasi}
          </button>
        </div>
      </div>
    </div>
  );
}
