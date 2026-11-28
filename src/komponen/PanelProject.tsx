import { useState } from "react";
import { toast } from "sonner";
import type { ProjectRingkas } from "../api/client";
import { api } from "../api/client";
import type { ProjectApi } from "../deck/use-project";
import { useRender } from "../render/use-render";
import { ConfirmDialog } from "./ConfirmDialog";
import { TombolRender } from "./TombolRender";

/** Panel project tersimpan: daftar, buat dari deck, unggah, render, hapus. */
export function PanelProject({ proyek }: { proyek: ProjectApi }) {
  const { items, memuat, galat, sibuk, muat, buatDariDeck, hapus, unggah, unggahCepat } = proyek;
  const [target, setTarget] = useState<ProjectRingkas | null>(null);
  const [dipilih, setDipilih] = useState<string | null>(null);
  const [pesan, setPesan] = useState<string | null>(null);

  // Render mengikuti project yang dipilih; kalau belum dipilih, pakai yang pertama.
  const projectRenderId = dipilih ?? items[0]?.id ?? null;
  const { render, meminta, galat: galatRender, mulai } = useRender(projectRenderId, () => {
    toast.success("Render selesai", { description: "Video siap diunduh." });
  });

  const konfirmasiHapus = async () => {
    if (!target) return;
    const hasil = await hapus(target.id);
    setTarget(null);
    if (hasil) {
      setPesan(`Terhapus: ${hasil.assets} asset, ${hasil.renders} render, ${hasil.file} file disk.`);
      toast.success("Project dihapus", {
        description: `${hasil.assets} asset, ${hasil.renders} render, ${hasil.file} file disk.`,
      });
      window.setTimeout(() => setPesan(null), 4000);
    } else {
      toast.error("Gagal menghapus project");
    }
  };

  const mintaRender = () => {
    if (projectRenderId) setDipilih(projectRenderId);
    toast.promise(mulai(), {
      loading: "Menyiapkan render…",
      error: "Gagal meminta render",
    });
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
            className="cursor-pointer rounded-xl border px-2.5 py-2 transition hover:bg-white/5"
            style={{
              borderColor: proyek.aktif?.id === p.id ? "var(--zy-ok)" : "var(--zy-hair)",
            }}
            data-testid={`project-${p.slug}`}
            onClick={() => {
              if (proyek.aktif?.id !== p.id) {
                void proyek.pilih(p.id);
                toast.success("Project dibuka", { description: p.title });
              }
            }}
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
                onClick={(e) => e.stopPropagation()}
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
                onClick={(e) => {
                  e.stopPropagation();
                  setTarget(p);
                }}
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

      <TombolRender
        adaProject={items.length > 0}
        progress={render?.progress ?? null}
        status={render?.status ?? null}
        meminta={meminta}
        galat={galatRender}
        urlUnduh={render?.status === "selesai" ? api.urlUnduh(render.id) : null}
        onMulai={mintaRender}
      />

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
