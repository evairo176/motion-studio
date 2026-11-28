# Motion Studio

Builder video vertikal 9:16 untuk konten edukasi. Preview per adegan, timeline, dan penyimpanan project ke database.

- Live: https://motion.evairo.fun
- Frontend: React + Vite + TypeScript + Tailwind (pure, tanpa UI lib eksternal)
- Backend: Express + Prisma + PostgreSQL
- Asset disimpan di disk (`storage/<projectId>/`), metadata di DB

## Struktur

```
src/                     # frontend
  api/client.ts          # HTTP client tipis (satu tempat base URL + error)
  deck/                  # logic: tipe, data deck, hook pemutar, hook project
  komponen/              # presentational: Panggung, Kontrol, PanelProject, ...
server/                  # backend
  prisma/schema.prisma   # Project -> Asset (onDelete: Cascade)
  src/services/          # project-service: buat, ubah, hapus (cascade file)
  src/storage.ts         # simpan/hapus file, validasi ekstensi
```

Aturan: komponen UI bersih dari logic. Semua fetch/state/computation ada di hook `use-*.ts`.

## Jalankan

Frontend:

```bash
npm install
npm run dev        # http://localhost:4184
npm run build
```

Backend:

```bash
cd server
cp .env.example .env      # isi DATABASE_URL, STORAGE_ROOT
npm install
npx prisma generate
npx prisma db push
npm run build && npm start   # http://localhost:4185
```

## API

| Method | Path | Keterangan |
|---|---|---|
| GET | `/api/health` | health check |
| GET | `/api/projects` | daftar project + jumlah asset |
| POST | `/api/projects` | buat project dari deck |
| GET | `/api/projects/:id` | detail + asset |
| PUT | `/api/projects/:id` | ubah judul/deskripsi/deck/platform |
| DELETE | `/api/projects/:id` | hapus project + **semua file & baris terkait** |
| POST | `/api/projects/:id/assets` | upload multipart field `file` |
| DELETE | `/api/projects/:id/assets/:assetId` | hapus satu asset |

### Cascade delete

`DELETE /api/projects/:id` menghapus baris `Project`, semua `Asset` dan `Render` (FK cascade),
lalu menghapus file fisik berdasarkan `Asset.relPath` dan seluruh folder `storage/<projectId>`.
Respons memuat jumlah yang dihapus: `{"dihapus":{"project":1,"assets":N,"renders":N,"file":N}}`.

DB cascade tidak menghapus file, jadi pembersihan disk dilakukan di service layer
(`src/services/project-service.ts`) dan folder dihapus tanpa syarat setelah baris DB hilang.

## Deploy

- Preview/build statis disajikan di `127.0.0.1:4183`
- API di `127.0.0.1:4185`
- Cloudflare Tunnel `motion.evairo.fun -> 127.0.0.1:4183`; `/api` diproxy lewat Vite ke `4185`
- Ingress tunnel dikelola **remote** (Cloudflare API), file `config.yml` lokal tidak menimpa remote
