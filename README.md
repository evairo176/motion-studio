# Motion Studio

Builder video vertikal 9:16 untuk konten edukasi. Fokus: preview per adegan,
timeline yang bisa di-scrub, dan panel narasi siap TTS.

Live: https://motion.evairo.fun

## Stack

- Vite + React 18 + TypeScript (strict)
- Tailwind CSS (token semantik `--zy-*`, tema gelap/terang)
- Tanpa UI library eksternal

## Struktur

```
src/
  deck/
    types.ts        # tipe domain: Deck, Adegan, Blok
    deck-cpns.ts    # isi deck 5 soal TIU CPNS
    index.ts        # registry, util waktu, pencarian adegan
    use-pemutar.ts  # logic pemutar: rAF, play/pause, seek, keyboard
    use-studio.ts   # logic halaman: pilih deck, tema
  komponen/
    HalamanStudio.tsx  # shell layout 3 kolom
    Panggung.tsx       # panggung 9:16 (presentasional)
    BlokAdegan.tsx     # renderer tiap jenis blok
    DaftarAdegan.tsx   # navigator adegan
    Kontrol.tsx        # tombol putar + scrub timeline
    PanelDetail.tsx    # subtitle, narasi, salin caption
    use-lebar.ts       # ukur lebar panggung (ResizeObserver)
  index.css
  main.tsx
```

Aturan: komponen hanya merender, semua state/fetch/handler ada di hook `use-*.ts`.

## Jalanin

```bash
npm install
npm run dev       # http://localhost:4184
npm run build     # tsc -b && vite build
npm run preview   # http://localhost:4183
```

## Nambah deck

Buat file baru di `src/deck/`, ekspor `Deck`, lalu daftarkan di
`DAFTAR_DECK` pada `src/deck/index.ts`. Durasi adegan dihitung dari panjang
narasi (~2,6 kata/detik) dengan batas minimum per adegan.

## Catatan isi

Semua angka soal sudah diverifikasi:

| Adegan | Soal | Jawaban |
|---|---|---|
| b1 | 2, 5, 11, 23, 47, ? | 95 (pola ×2+1) |
| b2 | 12 pekerja 20 hari, 15 hari? | 16 pekerja (tambah 4) |
| b3 | Rp200rb, diskon 20%+10% | Rp144.000 (sisa 72%) |
| b4 | 180 km, 40+50 km/j, 08.00 | 10.00 (2 jam) |
| b5 | X=99²−98², Y=200 | X=197, X<Y |
| bonus | 45²−44² | 89 |
