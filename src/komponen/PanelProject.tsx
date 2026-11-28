import { useState } from "react";
import type { ProjectRingkas } from "../api/client";
import type { ProjectApi } from "../deck/use-project";
import { ConfirmDialog } from "./ConfirmDialog";

/** Panel project tersimpan: daftar, buat dari deck, unggah, hapus. */
export function PanelProject({ proyek }: { proyek: ProjectApi }) {
  const { items, memuat, galat, sibuk, muat, buatDariDeck, hapus, unggah, unggahCepat } = proyek;
  const [target, setTarget] = useState<ProjectRingkas | null>(null);
  const [pesan, setPesan] = useState<string | null>(null);

  const konfirmasiHapus = async () => {
    if (!target) return;
    const hasil = await hapus(target.id);
    setTarget(null);
    if (hasil) {
      setPesan(`Terhapus: ${hasil.assets} asset, ${hasil.renders} render, ${hasil.file} file disk.`);
      window.setTimeout(() => setPesan(null), 4000);
    }
  };

  return (
    <div className="kaca p-3" data-testid="panel-project">
      <div className="mb-2 flex items-center justify-between">
        <span className="label-mikro">Project tersimpan</span>
        <button type="button" className="tombol" onClick={() => void muat()} disabled={memuat} data-testid="muat-ulang">
          {memuat ? "Memuat…" : "↻"}
        </button>
      </div>

      {galat ? (
        <p className="mb-2 rounded-lg border px-2 py-1.5 text-[11px]" style={{ borderColor: "var(--zy-bad)", color: "var(--zy-bad)" }}>
          {galat}
        </p>
      ) : null}
      {pesan ? (
        <p className="mb-2 rounded-lg border px-2 py-1.5 text-[11px]" style={{ borderColor: "var(--zy-ok)", color: "var(--zy-ok)" }} data-testid="pesan-hapus">
          {pesan}
        </p>
      ) : null}

      {memuat && items.length === 0 ? (
        <div className="flex flex-col gap-2" aria-busy="true" data-testid="loading-project">
          {[0, 1, 2].map((i) => (
            <div key={i} className="denyut h-11 rounded-lg" style={{ background: "var(--zy-elev)", animationDelay: `${i * 160}ms` }} />
          ))}
        </div>
      ) : null}

      {!memuat && items.length === 0 ? (
        <p className="py-2 text-center text-[11px]" style={{ color: "var(--zy-micro)" }}>
          Belum ada project tersimpan.
        </p>
      ) : null}

      <ul className="flex flex-col gap-1.5" data-testid="daftar-project">
        {items.map((p) => (
          <li
            key={p.id}
            className="rounded-xl border px-2.5 py-2"
            style={{ borderColor: "var(--zy-hair)" }}
            data-testid={`project-${p.slug}`}
          >
            <div className="flex items-start gap-2">
              <div className="min-w-0 flex-1">
                <div className="truncate text-[12px] font-medium" title={p.title}>
                  {p.title}
                </div>
                <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]" style={{ color: "var(--zy-micro)" }}>
                  <span>{p.slug}</span>
                  <span>·</span>
                  <span>{p.ratio}</span>
                  <span>·</span>
                  <span>{p._count.assets} file</span>
                  <span>·</span>
                  <span>{p.status}</span>
                </div>
              </div>
              <label
                className="tombol shrink-0 cursor-pointer"
                title="Unggah file untuk project ini"
                data-testid={`unggah-${p.slug}`}
              >
                {sibuk === p.id ? "…" : "↑"}
                <input
                  type="file"
                  className="sr-only"
                  accept=".zip,.mp3,.wav,.m4a,.srt,.vtt"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void unggah(p.id, f);
                    e.target.value = "";
                  }}
                />
              </label>
              <button
                type="button"
                className="tombol shrink-0"
                style={{ color: "var(--zy-bad)", borderColor: "var(--zy-bad)" }}
                onClick={() => setTarget(p)}
                disabled={sibuk === p.id}
                aria-label={`Hapus project ${p.title}`}
                data-testid={`hapus-${p.slug}`}
              >
                🗑
              </button>
            </div>
          </li>
        ))}
      </ul>

      <label
        className="tombol tombol-utama mt-2 flex w-full cursor-pointer items-center justify-center gap-1.5"
        title="Unggah file asset (zip, mp3, wav, m4a, srt, vtt)"
        aria-disabled={sibuk === "cepat"}
        data-testid="unggah-cepat"
      >
        {sibuk === "cepat" ? "Mengunggah…" : "Unggah project"}
        <input
          type="file"
          className="sr-only"
          accept=".zip,.mp3,.wav,.m4a,.srt,.vtt"
          disabled={sibuk === "cepat"}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void unggahCepat(f);
            e.target.value = "";
          }}
        />
      </label>

      <button
        type="button"
        className="tombol mt-1.5 w-full"
        onClick={() => void buatDariDeck()}
        disabled={sibuk === "buat"}
        data-testid="simpan-project"
      >
        {sibuk === "buat" ? "Menyimpan…" : "Simpan deck ini ke database"}
      </button>
      <p className="mt-1.5 text-[10px] leading-relaxed" style={{ color: "var(--zy-micro)" }}>
        Hapus project ikut menghapus semua file asset dan baris render yang terikat padanya.
      </p>

      <ConfirmDialog
        buka={target !== null}
        judul={`Hapus "${target?.title ?? ""}"?`}
        deskripsi="Semua file asset, render, dan baris database milik project ini dihapus permanen. Tidak bisa dibatalkan."
        labelKonfirmasi="Hapus permanen"
        onKonfirmasi={() => void konfirmasiHapus()}
        onBatal={() => setTarget(null)}
      />
    </div>
  );
}
