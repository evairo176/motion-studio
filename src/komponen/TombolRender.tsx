// Presentational saja: tidak ada fetch/state logic di sini.
// Semua data dan aksi datang dari props (dari use-render).

export interface PropsTombolRender {
  /** 0-100; null = belum ada job. */
  progress: number | null;
  /** queued | rendering | selesai | gagal | null */
  status: string | null;
  meminta: boolean;
  galat: string | null;
  adaProject: boolean;
  urlUnduh: string | null;
  onMulai: () => void;
}

const labelStatus = (status: string | null, progress: number | null) => {
  if (status === "queued") return "Menunggu antrean";
  if (status === "rendering") return `Merender ${progress ?? 0}%`;
  return "Render video";
};

export function TombolRender({
  progress,
  status,
  meminta,
  galat,
  adaProject,
  urlUnduh,
  onMulai,
}: PropsTombolRender) {
  const jalan = status === "queued" || status === "rendering";
  const bisaUnduh = status === "selesai" && !!urlUnduh;
  const nonaktif = !adaProject || meminta || jalan;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <button
          type="button"
          data-testid="tombol-render"
          onClick={onMulai}
          disabled={nonaktif}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {jalan ? (
            <span className="denyut inline-block h-2 w-2 rounded-full bg-emerald-400" aria-hidden />
          ) : (
            <span aria-hidden>▶</span>
          )}
          <span>{jalan ? labelStatus(status, progress) : "Render video"}</span>
        </button>

        {bisaUnduh && (
          <a
            data-testid="unduh-render"
            href={urlUnduh}
            download
            className="inline-flex items-center gap-2 rounded-md border border-emerald-400/30 bg-emerald-400/10 px-3 py-2 text-sm font-medium text-emerald-300 transition hover:bg-emerald-400/20"
          >
            ↓ Unduh
          </a>
        )}
      </div>

      {jalan && (
        <div
          role="progressbar"
          aria-valuenow={progress ?? 0}
          aria-valuemin={0}
          aria-valuemax={100}
          data-testid="progress-render"
          className="h-1 w-full overflow-hidden rounded-full bg-white/10"
        >
          <div
            className="h-full rounded-full bg-emerald-400 transition-[width] duration-500"
            style={{ width: `${Math.max(2, progress ?? 0)}%` }}
          />
        </div>
      )}

      {galat && (
        <p data-testid="galat-render" className="text-xs leading-relaxed text-rose-300">
          {galat}
        </p>
      )}
    </div>
  );
}
