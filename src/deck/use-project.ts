import { useCallback, useEffect, useState } from "react";
import { api, type AssetDto, type ProjectRingkas } from "../api/client";
import { deckCpns } from "./deck-cpns";
import type { Deck } from "./types";

/**
 * Logic daftar project: muat, unggah, hapus.
 * Semua efek samping ada di sini; komponen tinggal memanggil.
 */
export function useProject() {
  const [items, setItems] = useState<ProjectRingkas[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState<string | null>(null);
  const [sibuk, setSibuk] = useState<string | null>(null);
  // Project yang sedang dibuka. Deck-nya yang dipakai preview, bukan deck bundle.
  const [aktif, setAktif] = useState<{ id: string; deck: Deck } | null>(null);

  const muat = useCallback(async () => {
    setMemuat(true);
    setGalat(null);
    try {
      const r = await api.daftarProject();
      setItems(r.items);
    } catch (e) {
      setGalat(e instanceof Error ? e.message : "gagal memuat project");
    } finally {
      setMemuat(false);
    }
  }, []);

  useEffect(() => {
    void muat();
  }, [muat]);

  /** Buka project: ambil detail dari server, deck-nya dipakai preview. */
  const pilih = useCallback(async (id: string) => {
    setSibuk(id);
    setGalat(null);
    try {
      const d = await api.detailProject(id);
      const deck = (d as unknown as { deck?: Deck }).deck;
      if (deck?.adegan?.length) {
        setAktif({ id, deck });
        return true;
      }
      setGalat("project ini tidak punya deck");
      return false;
    } catch (e) {
      setGalat(e instanceof Error ? e.message : "gagal membuka project");
      return false;
    } finally {
      setSibuk(null);
    }
  }, []);

  // Saat daftar pertama kali datang, buka project pertama supaya preview
  // langsung menampilkan deck dari database, bukan deck bundle.
  useEffect(() => {
    if (!aktif && items.length > 0) void pilih(items[0].id);
  }, [items, aktif, pilih]);

  /** Buat project dari deck bawaan (idempoten: slug unik yang sudah ada = 409). */
  const buatDariDeck = useCallback(async () => {
    setSibuk("buat");
    setGalat(null);
    try {
      await api.buatProject({
        slug: `${deckCpns.slug}-${Date.now().toString(36)}`,
        title: deckCpns.judul,
        description: deckCpns.deskripsi,
        deck: deckCpns,
        status: "draft",
      });
      await muat();
      return true;
    } catch (e) {
      setGalat(e instanceof Error ? e.message : "gagal membuat project");
      return false;
    } finally {
      setSibuk(null);
    }
  }, [muat]);

  /** Hapus project: server wajib ikut menghapus semua file & baris terkait. */
  const hapus = useCallback(
    async (id: string) => {
      setSibuk(id);
      setGalat(null);
      try {
        const r = await api.hapusProject(id);
        setItems((prev) => prev.filter((p) => p.id !== id));
        return r.dihapus;
      } catch (e) {
        setGalat(e instanceof Error ? e.message : "gagal menghapus project");
        return null;
      } finally {
        setSibuk(null);
      }
    },
    []
  );

  const unggah = useCallback(
    async (id: string, file: File): Promise<AssetDto | null> => {
      setSibuk(id);
      setGalat(null);
      try {
        const a = await api.unggahAsset(id, file);
        setItems((prev) => prev.map((p) => (p.id === id ? { ...p, _count: { ...p._count, assets: p._count.assets + 1 } } : p)));
        // Zip paket konten mengubah deck di server: muat ulang supaya preview ikut.
        if (a.deckDiperbarui) await pilih(id);
        return a;
      } catch (e) {
        setGalat(e instanceof Error ? e.message : "gagal mengunggah file");
        return null;
      } finally {
        setSibuk(null);
      }
    },
    [pilih]
  );

  /**
   * Unggah cepat: kalau project terakhir dari deck belum ada, buat dulu,
   * lalu unggah ke project itu. Satu tombol untuk dua langkah.
   */
  const unggahCepat = useCallback(
    async (file: File): Promise<AssetDto | null> => {
      setSibuk("cepat");
      setGalat(null);
      try {
        let id = items.find((p) => p.slug.startsWith(deckCpns.slug))?.id;
        if (!id) {
          const p = await api.buatProject({
            slug: `${deckCpns.slug}-${Date.now().toString(36)}`,
            title: deckCpns.judul,
            description: deckCpns.deskripsi,
            deck: deckCpns,
            status: "draft",
          });
          id = p.id;
        }
        const a = await api.unggahAsset(id, file);
        await muat();
        return a;
      } catch (e) {
        setGalat(e instanceof Error ? e.message : "gagal mengunggah file");
        return null;
      } finally {
        setSibuk(null);
      }
    },
    [items, muat]
  );

  return { items, memuat, galat, sibuk, muat, pilih, aktif, buatDariDeck, hapus, unggah, unggahCepat };
}

export type ProjectApi = ReturnType<typeof useProject>;
