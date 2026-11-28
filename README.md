# OCR Sensor Hidroponik

Aplikasi web (Next.js) untuk membaca nilai **pH**, **TDS**, dan **Suhu** dari foto alat ukur hidroponik, lalu mengisi form pencatatan.

Pembacaan angka dilakukan oleh model visi Google Gemini (paket gratis) lewat API route Next.js. Key API hanya disimpan di server, tidak pernah dikirim ke browser.

## Cara pakai

1. Buka halaman, lalu tekan ikon gambar di salah satu kolom.
2. Pilih atau ambil foto ketiga alat ukur dalam satu gambar.
3. Aplikasi mengisi pH, TDS, dan Suhu secara otomatis.
4. Periksa angkanya, koreksi bila perlu, lalu tekan **Simpan**.

Riwayat disimpan di browser (localStorage) dengan batas 20 entri terakhir.

## Menjalankan

1. Buat API key di Google AI Studio, lalu salin `.env.example` menjadi `.env.local`:

   ```bash
   cp .env.example .env.local
   # isi GEMINI_API_KEY di .env.local
   ```

2. Jalankan:

   ```bash
   npm install
   npm run dev     # http://localhost:3000
   npm run build && npm start
   ```

Jangan commit `.env.local`. File itu sudah masuk `.gitignore`.

## Batas nilai

| Sensor | Rentang yang diterima |
|--------|-----------------------|
| pH | 0 – 14 |
| TDS | 0 – 9990 ppm (indikator x10 dikalikan oleh model) |
| Suhu | -50 – 300 °C |

Nilai di luar rentang atau yang tidak terbaca dikosongkan, lalu diisi manual.

## Catatan

- Foto dikirim ke layanan Google untuk dibaca. Pastikan ini sesuai dengan kebijakan data Anda.
- Hasil pembacaan bisa keliru. Selalu periksa angkanya sebelum menekan Simpan.
- Riwayat hanya disimpan di browser ini, bukan di database.

## Referensi

Lihat [docs/REFERENSI.md](docs/REFERENSI.md).
