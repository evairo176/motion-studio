import { useCallback, useEffect, useState } from "react";
import { api, type AssetDto, type ProjectRingkas } from "../api/client";
import { deckCpns } from "./deck-cpns";

/**
 * Logic daftar project: muat, unggah, hapus.
 * Semua efek samping ada di sini; komponen tinggal memanggil.
 */
export function useProject() {
  const [items, setItems] = useState<ProjectRingkas[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState<string | null>(null);
  const [sibuk, setSibuk] = useState<string | null>(null);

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
        return a;
      } catch (e) {
        setGalat(e instanceof Error ? e.message : "gagal mengunggah file");
        return null;
      } finally {
        setSibuk(null);
      }
    },
    []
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

  return { items, memuat, galat, sibuk, muat, buatDariDeck, hapus, unggah, unggahCepat };
}

export type ProjectApi = ReturnType<typeof useProject>;
