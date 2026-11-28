import type { Adegan, Blok, Deck } from "./types";

/**
 * Deck 5 soal TIU CPNS.
 * Angka sudah diverifikasi:
 *  2,5,11,23,47 -> 95 | 12 pekerja/20 hari -> 16 pekerja (tambah 4)
 *  Rp200rb diskon 20%+10% -> Rp144.000 | 180 km / (40+50) -> 2 jam (10.00)
 *  99^2-98^2 = 197 < 200 | bonus 45^2-44^2 = 89
 */

const detikKata = 2.6; // rata-rata tempo tutor cepat: ~2,6 kata/detik

/** Hitung durasi minimum yang masuk akal dari naskah, dibulatkan ke atas. */
function durasiDari(narasi: string, minimum: number): number {
  const kata = narasi.trim().split(/\s+/).length;
  return Math.max(minimum, Math.ceil((kata / detikKata) * 10) / 10);
}

function adegan(id: string, badge: string, narasi: string, subtitle: string, blok: Blok[], minimum: number, aksen?: string): Adegan {
  return { id, badge, narasi, subtitle, blok, aksen, mulai: 0, selesai: durasiDari(narasi, minimum) };
}

const mentah: Adegan[] = [
  adegan(
    "b0",
    "TIU CPNS • 50 DETIK/SOAL",
    "Jangan hitung manual soal CPNS kalau nggak mau kehabisan waktu. Ini lima pola matematika yang paling sering keluar dan cara cepatnya!",
    "Jangan hitung manual soal CPNS! Ini 5 pola matematika langganan keluar + cara cepatnya.",
    [
      { jenis: "judul", teks: "5 SOAL TIU CPNS", aksen: "LANGGANAN KELUAR", ikon: "⏱" },
      { jenis: "catatan", teks: "Jangan hitung manual kalau nggak mau kehabisan waktu!" },
    ],
    4
  ),
  adegan(
    "b1",
    "SOAL 1 • DERET ANGKA",
    "Pertama, deret angka. Kalau angkanya melonjak makin jauh, curigai pola perkalian. Lihat ini: dua ke lima, dikali dua tambah satu. Lima ke sebelas, sama! Jadi empat puluh tujuh kali dua tambah satu, hasilnya sembilan puluh lima.",
    "Deret Angka: melonjak jauh, cek pola perkalian. 47 × 2 + 1 = 95.",
    [
      { jenis: "catatan", teks: "Lonjakan makin jauh: curigai pola perkalian" },
      { jenis: "rumus", teks: "2, 5, 11, 23, 47, ?", warna: "soal" },
      { jenis: "trik", teks: "Pola berulang: ×2 + 1" },
      { jenis: "jawaban", teks: "47 × 2 + 1 = 95" },
    ],
    8,
    "#38BDF8"
  ),
  adegan(
    "b2",
    "SOAL 2 • BERBALIK NILAI",
    "Kedua, perbandingan berbalik nilai. Dua belas pekerja selesai dua puluh hari. Kalau mau beres lima belas hari, butuh berapa orang? Makin cepat hari, makin banyak orang. Jadi kali sejajar, bagi sisa. Dua belas kali dua puluh dibagi lima belas, dapat enam belas. Awas jebakan: kalau ditanya tambahan pekerja, jawabannya empat!",
    "Berbalik nilai: kali sejajar, bagi sisa. 12 × 20 ÷ 15 = 16 pekerja.",
    [
      { jenis: "rumus", teks: "12 pekerja = 20 hari\n? pekerja = 15 hari", warna: "soal" },
      { jenis: "jebakan", teks: "Bukan kali silang!" },
      { jenis: "trik", teks: "Kali sejajar, bagi sisa:\n12 × 20 ÷ 15 = 16 pekerja" },
      { jenis: "jawaban", teks: "Awas jebakan: tambahan = 4 orang" },
    ],
    9,
    "#F59E0B"
  ),
  adegan(
    "b3",
    "SOAL 3 • DISKON GANDA",
    "Ketiga, diskon ganda. Jaket dua ratus ribu didiskon dua puluh persen, lalu sepuluh persen lagi. Ingat, ini bukan diskon tiga puluh persen! Hitung sisa bayarnya: delapan puluh persen kali sembilan puluh persen sama dengan tujuh puluh dua persen. Kali dua ratus ribu, bayarnya seratus empat puluh empat ribu.",
    "Diskon ganda: 20% + 10% bukan 30%. Sisa bayar 80% × 90% = 72%.",
    [
      { jenis: "catatan", teks: "Harga jaket Rp200.000" },
      { jenis: "rumus", teks: "Diskon 20% + 10%", warna: "soal" },
      { jenis: "jebakan", teks: "Bukan diskon 30%!" },
      { jenis: "trik", teks: "Hitung sisa bayar:\n80% × 90% = 72%" },
      { jenis: "jawaban", teks: "72% × Rp200.000 = Rp144.000" },
    ],
    9,
    "#10B981"
  ),
  adegan(
    "b4",
    "SOAL 4 • BERPAPASAN",
    "Keempat, soal berpapasan. Jarak seratus delapan puluh kilometer, dua mobil saling mendekat dari jam delapan pagi dengan kecepatan empat puluh dan lima puluh. Tinggal bagi jarak dengan total kecepatan. Seratus delapan puluh bagi sembilan puluh sama dengan dua jam. Ketemu jam sepuluh pas!",
    "Berpapasan: jarak ÷ total kecepatan. 180 ÷ (40 + 50) = 2 jam, ketemu 10.00.",
    [
      { jenis: "catatan", teks: "Berangkat 08.00 • Jarak 180 km" },
      { jenis: "rumus", teks: "40 km/j ⇄ 50 km/j", warna: "soal" },
      { jenis: "trik", teks: "Waktu = Jarak ÷ Total Kecepatan\n180 ÷ (40 + 50) = 2 jam" },
      { jenis: "jawaban", teks: "Ketemu pukul 10.00" },
    ],
    8,
    "#8B5CF6"
  ),
  adegan(
    "b5",
    "SOAL 5 • KUANTITATIF",
    "Kelima, perbandingan kuantitatif. Jangan kuadratkan sembilan puluh sembilan satu per satu! Pakai rumus selisih kuadrat: jumlahkan kali selisihnya. Sembilan puluh sembilan tambah sembilan puluh delapan jadi seratus sembilan puluh tujuh, dikali satu. Jelas X lebih kecil dari Y.",
    "Kuantitatif: pakai selisih kuadrat (a+b)(a-b). X = 197, jadi X < Y.",
    [
      { jenis: "rumus", teks: "X = 99² − 98²\nY = 200", warna: "soal" },
      { jenis: "trik", teks: "Selisih kuadrat: (a + b)(a − b)\n(99 + 98)(99 − 98) = 197 × 1" },
      { jenis: "jawaban", teks: "X = 197  →  X < Y" },
    ],
    8,
    "#EC4899"
  ),
  adegan(
    "b6",
    "SOAL BONUS • KOMEN DI BAWAH",
    "Save video ini biar nggak lupa saat latihan. Coba jawab soal bonus di layar ini di kolom komentar!",
    "Save buat latihan! Jawab soal bonus 45² − 44² di kolom komentar.",
    [
      { jenis: "judul", teks: "SAVE BUAT", aksen: "LATIHAN!", ikon: "★" },
      { jenis: "catatan", teks: "Coba pakai trik nomor 5:" },
      { jenis: "rumus", teks: "45² − 44² = ?", warna: "trik" },
    ],
    5,
    "#F59E0B"
  ),
];

/** Ubah durasi relatif jadi timeline absolut berurutan. */
function rapikan(adegan: Adegan[]): Adegan[] {
  let kursor = 0;
  return adegan.map((a) => {
    const hasil = { ...a, mulai: Math.round(kursor * 10) / 10, selesai: Math.round((kursor + (a.selesai - a.mulai)) * 10) / 10 };
    kursor = hasil.selesai;
    return hasil;
  });
}

const adeganFinal = rapikan(mentah);

export const deckCpns: Deck = {
  slug: "cpns-5-soal-mtk",
  judul: "5 Soal Matematika TIU CPNS Langganan Keluar",
  deskripsi:
    "Lima pola soal TIU CPNS yang paling sering muncul, lengkap dengan trik cepat, jebakan yang bikin kehabisan waktu, dan soal bonus untuk memancing komentar.",
  rasio: "9:16",
  platform: ["TikTok", "YouTube Shorts", "Instagram Reels"],
  adegan: adeganFinal,
  caption:
    "5 pola matematika TIU CPNS paling sering keluar + trik anti-jebakan. Simpan buat latihan, dan jawab soal bonus 45² − 44² di komentar.",
  hashtag: ["#cpns", "#tiucpns", "#trikmatematika", "#pejuangcpns", "#shorts"],
};
