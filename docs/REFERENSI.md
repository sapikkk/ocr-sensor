# Referensi Proyek OCR Sensor Hidroponik

Daftar referensi pendukung untuk scanner OCR sensor hidroponik berbasis web (Next.js, client-side).

## 1. OCR, Seven-Segment & Pemrosesan Gambar

| No | Repositori | Peran & Alasan |
|----|------------|----------------|
| 1 | [naptha/tesseract.js](https://github.com/naptha/tesseract.js/) | Mesin OCR WebAssembly di browser dengan whitelist angka (`0123456789.`) tanpa perlu server. |
| 2 | [TechStark/opencv-js](https://github.com/TechStark/opencv-js) | Paket NPM OpenCV.js + TypeScript untuk grayscale, adaptive threshold, dilasi, dan pelurusan sudut di browser. |
| 3 | [arturaugusto/7seg-ocr](https://github.com/arturaugusto/7seg-ocr) | Pembaca angka seven-segment berbasis JavaScript langsung di browser tanpa training model. |
| 4 | [kiichi/meter-cap](https://github.com/kiichi/meter-cap) | Contoh aplikasi web OCR meteran digital seven-segment sebagai referensi cepat. |
| 5 | [Donaldcwl/browser-image-compression](https://github.com/Donaldcwl/browser-image-compression) | Kompresi dan pengecilan resolusi foto kamera di Web Worker agar OCR lebih cepat. |
| 6 | [nodeca/pica](https://github.com/nodeca/pica) | Resize gambar berkecepatan tinggi di browser untuk menormalkan ukuran frame kamera. |
| 7 | [huggingface/transformers.js](https://github.com/huggingface/transformers.js/) | Menjalankan model AI visi komputer di browser (opsional, untuk deteksi layar otomatis). |
| 8 | [jiweibo/SSOCR](https://github.com/jiweibo/SSOCR) | Pembaca layar seven-segment berbasis aturan geometris OpenCV Python (alternatif backend ringan). |
| 9 | [PaddlePaddle/PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR) | Mesin OCR Python dengan deteksi orientasi teks otomatis, untuk migrasi backend API. |
| 10 | [ultralytics/ultralytics](https://github.com/ultralytics/ultralytics) | Model YOLOv8-nano untuk auto-crop layar LCD pada arsitektur two-stage. |

## 2. Kamera Web & Cropping

| No | Repositori | Peran & Alasan |
|----|------------|----------------|
| 11 | [mozmorris/react-webcam](https://github.com/mozmorris/react-webcam) | Komponen kamera React untuk kamera belakang HP dan snapshot ke `<canvas>`. |
| 12 | [ValentinH/react-easy-crop](https://github.com/ValentinH/react-easy-crop) | Komponen crop dan zoom sentuh untuk penyesuaian manual area LCD. |

## 3. Framework & UI

| No | Repositori | Peran & Alasan |
|----|------------|----------------|
| 13 | [vercel/next.js](https://github.com/vercel/next.js) | Framework React utama, komponen client-side dan API route bila perlu. |
| 14 | [tailwindlabs/tailwindcss](https://github.com/tailwindlabs/tailwindcss) | Utility-first CSS untuk overlay kamera dan form. |
| 15 | [shadcn-ui/ui](https://github.com/shadcn-ui/ui) | Komponen UI siap pakai (input, card, button, dialog) yang disalin ke proyek. |
| 16 | [saadeghi/daisyui](https://github.com/saadeghi/daisyui) | Plugin komponen Tailwind untuk prototyping tampilan mobile. |
| 17 | [lucide-icons/lucide](https://github.com/lucide-icons/lucide) | Ikon SVG ringan (kamera, tetes air, suhu, simpan). |
| 18 | [emilkowalski/sonner](https://github.com/emilkowalski/sonner) | Notifikasi toast untuk status scan dan penyimpanan. |
| 19 | [emilkowalski/vaul](https://github.com/emilkowalski/vaul) | Bottom drawer untuk panel konfirmasi 1-klik di layar HP. |

## 4. Form, Validasi & State

| No | Repositori | Peran & Alasan |
|----|------------|----------------|
| 20 | [react-hook-form/react-hook-form](https://github.com/react-hook-form/react-hook-form) | Pengelola form auto-fill pH, TDS, dan Suhu. |
| 21 | [colinhacks/zod](https://github.com/colinhacks/zod) | Validasi skema dan batas logika hidroponik (pH 0–14, TDS 0–9990, Suhu -50–300). |
| 22 | [pmndrs/zustand](https://github.com/pmndrs/zustand) | State management minimalis untuk state scan dan riwayat sementara. |
| 23 | [juliencrn/usehooks-ts](https://github.com/juliencrn/usehooks-ts) | Kumpulan React hooks TypeScript (localStorage, debounce, mediaQuery). |

## 5. Penyimpanan Offline & Database

| No | Repositori | Peran & Alasan |
|----|------------|----------------|
| 24 | [dexie/Dexie.js](https://github.com/dexie/Dexie.js) | Wrapper IndexedDB untuk menyimpan log nutrisi secara offline. |
| 25 | [localForage/localForage](https://github.com/localforage/localforage) | Penyimpanan offline key-value dengan API mirip localStorage. |
| 26 | [supabase/supabase-js](https://github.com/supabase/supabase-js) | SDK klien untuk menyimpan log ke Postgres tanpa membangun backend sendiri. |
| 27 | [pocketbase/pocketbase](https://github.com/pocketbase/pocketbase) | Backend open-source satu file (SQLite + REST API + Auth) untuk self-host ringan. |

## 6. PWA, Grafik Tren & Export

| No | Repositori | Peran & Alasan |
|----|------------|----------------|
| 28 | [serwist/serwist](https://github.com/serwist/serwist) | Toolkit Service Worker untuk Next.js agar bisa berjalan offline sebagai PWA. |
| 29 | [leeoniya/uPlot](https://github.com/leeoniya/uPlot) | Grafik time-series berbasis Canvas untuk memantau tren pH, TDS, dan Suhu. |
| 30 | [mholt/PapaParse](https://github.com/mholt/PapaParse) | Parser/generator CSV untuk ekspor riwayat log ke spreadsheet. |

## 7. Audit Kualitas Web (Lighthouse)

- [GoogleChrome/lighthouse](https://github.com/GoogleChrome/lighthouse): audit Performance, PWA, Accessibility, dan Best Practices.
- [GoogleChrome/lighthouse-ci](https://github.com/GoogleChrome/lighthouse-ci): audit Lighthouse otomatis di setiap commit atau PR.
- [thetestingacademy/lighthouse-performance](https://qaskills.sh/skills/thetestingacademy/lighthouse-performance): skill panduan audit Lighthouse untuk AI coding agent.

## 8. Core Agent Skills

- [DietrichGebert/ponytail](https://github.com/dietrichgebert/ponytail): mencegah over-engineering. Instal: `npx skills add https://github.com/dietrichgebert/ponytail --skill ponytail`
- [JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman): mode respons ringkas untuk hemat token. Instal: `npx skills add JuliusBrussee/caveman -g`
- [caveman-review](https://www.skills.sh/juliusbrussee/caveman/caveman-review): varian skill caveman untuk code review ringkas.
- [obra/superpowers](https://github.com/obra/superpowers): metodologi agentic coding (writing-plans, executing-plans, TDD, debugging).
- [super-caveman-writing-plans](https://www.skills.sh/nico-buescher/skills/super-caveman-writing-plans): perencanaan superpowers dengan gaya caveman.
- [super-caveman-executing-plans](https://www.skills.sh/nico-buescher/skills/super-caveman-executing-plans): eksekusi rencana superpowers dalam mode hemat token.

## 9. Skill Resmi Web, Next.js, UI & Visi Komputer

- [vercel-labs/skills](https://github.com/vercel-labs/skills): CLI resmi (`npx skills find` / `npx skills add`).
- [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills): react-best-practices dan web-design-guidelines.
- [anthropics/skills](https://github.com/anthropics/skills): standar format SKILL.md.
- [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills): skill engineering standar produksi (performa web, review).
- [saadeghi/daisyui](https://github.com/saadeghi/daisyui): skill resmi DaisyUI (`npx skills add saadeghi/daisyui`).
- [huggingface/skills (transformers-js)](https://github.com/huggingface/skills/blob/main/skills/transformers-js/SKILL.md): skill untuk transformers.js di browser.

## 10. Direktori Skill

- [sickn33/agentic-awesome-skills](https://github.com/sickn33/agentic-awesome-skills): 3.000+ skill.
- [VoltAgent/awesome-agent-skills](https://github.com/VoltAgent/awesome-agent-skills): kurasi 1.000+ agent skill.
- [ComposioHQ/awesome-claude-skills](https://github.com/ComposioHQ/awesome-claude-skills): kurasi skill untuk workflow coding.
- [travisvn/awesome-claude-skills](https://github.com/travisvn/awesome-claude-skills): skill tambahan dan resource kustomisasi.
