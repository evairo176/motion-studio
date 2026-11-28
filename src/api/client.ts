// Klien HTTP tipis. Satu tempat untuk base URL, error, dan parsing.
const BASE = "/api";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function minta<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: init?.body instanceof FormData ? init.headers : { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  const teks = await res.text();
  const data = teks ? JSON.parse(teks) : null;
  if (!res.ok) throw new ApiError(res.status, data?.error ?? `HTTP ${res.status}`);
  return data as T;
}

export interface ProjectRingkas {
  id: string;
  slug: string;
  title: string;
  description: string;
  ratio: string;
  status: string;
  platforms: string[];
  createdAt: string;
  updatedAt: string;
  _count: { assets: number; renders: number };
}

export interface AssetDto {
  id: string;
  projectId: string;
  kind: string;
  relPath: string;
  fileName: string;
  mimeType: string;
  size: number;
  createdAt: string;
  /** Hanya untuk zip paket konten: true kalau deck project ikut diperbarui. */
  deckDiperbarui?: boolean;
  /** Jumlah adegan setelah konversi paket (kalau deckDiperbarui). */
  adegan?: number;
}

export interface ProjectDetail extends Omit<ProjectRingkas, "_count"> {
  deck: unknown;
  caption: string;
  hashtags: string[];
  assets: AssetDto[];
  renders: { id: string; status: string; size: number | null; createdAt: string }[];
}

export interface RenderDto {
  id: string;
  projectId: string;
  status: "queued" | "rendering" | "selesai" | "gagal";
  progress: number;
  relPath: string | null;
  size: number | null;
  message: string | null;
  frameTotal: number | null;
  createdAt: string;
  selesaiAt: string | null;
}

export const api = {
  daftarProject: () => minta<{ items: ProjectRingkas[] }>("/projects"),
  detailProject: (id: string) => minta<ProjectDetail>(`/projects/${id}`),
  buatProject: (body: unknown) => minta<ProjectDetail>("/projects", { method: "POST", body: JSON.stringify(body) }),
  hapusProject: (id: string) =>
    minta<{ id: string; dihapus: { project: number; assets: number; renders: number; file: number } }>(`/projects/${id}`, {
      method: "DELETE",
    }),
  unggahAsset: (id: string, file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    return minta<AssetDto>(`/projects/${id}/assets`, { method: "POST", body: fd });
  },
  hapusAsset: (id: string, assetId: string) =>
    minta<{ id: string; fileTerhapus: boolean }>(`/projects/${id}/assets/${assetId}`, { method: "DELETE" }),

  /** Minta render; idempoten - kalau masih ada job jalan, server balas job itu. */
  mintaRender: (projectId: string) =>
    minta<RenderDto>(`/projects/${projectId}/render`, { method: "POST" }),
  statusRender: (renderId: string) => minta<RenderDto>(`/renders/${renderId}`),
  daftarRender: (projectId: string) => minta<{ items: RenderDto[] }>(`/projects/${projectId}/renders`),
  urlUnduh: (renderId: string) => `${BASE}/renders/${renderId}/unduh`,
};
