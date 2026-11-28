# OCR Sensor Hidroponik

Aplikasi web (Next.js) untuk membaca nilai **pH**, **TDS**, dan **Suhu** dari foto alat ukur hidroponik, lalu mengisi form pencatatan.

Semua pemrosesan berjalan di browser (client-side) menggunakan [tesseract.js](https://github.com/naptha/tesseract.js). Tidak ada server OCR dan tidak ada biaya API.

## Cara pakai

1. Buka halaman, lalu tekan ikon gambar di salah satu kolom.
2. Pilih atau ambil foto ketiga alat ukur dalam satu gambar.
3. Aplikasi mengisi pH, TDS, dan Suhu secara otomatis.
4. Periksa angkanya, koreksi bila perlu, lalu tekan **Simpan**.

Riwayat disimpan di browser (localStorage) dengan batas 20 entri terakhir.

## Menjalankan

```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
```

## Aturan pembacaan

| Sensor | Sumber gambar | Pola yang dicari | Rentang |
|--------|---------------|------------------|---------|
| pH | Orientasi asli | `d.dd` (atau `ddd` → dibagi 100 jika titik hilang) | 0.00 – 14.00 |
| Suhu | Orientasi asli | `d.d` (atau `ddd` → dibagi 10 jika titik hilang) | -50.0 – 300.0 °C |
| TDS | Diputar 90° | `ddd` dikali 10 (indikator x10) | 0 – 9990 ppm |

Teks kecil di bodi alat dibuang dengan menyaring angka berdasarkan tinggi huruf.

## Catatan

- Hasil OCR bisa keliru pada pantulan cahaya kuat atau foto miring. Selalu periksa nilai sebelum menyimpan.
- Pengaturan x10 pada TDS dianggap aktif. Jika tidak aktif, koreksi nilainya secara manual.

## Referensi

Lihat [docs/REFERENSI.md](docs/REFERENSI.md).
