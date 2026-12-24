# life-app — Resumable Implementation Task List

> File ini dibuat agar progres pengerjaan `specs.md` dapat dilacak dan dilanjutkan kapan saja (bahkan jika kuota habis atau memulai sesi baru).
> **Aturan Resume:** Baca `specs.md` dan `TASKS.md` ini, lalu lanjutkan dari item pertama yang belum dicentang (`[ ]`).

---

## Phase 1: Init & Security Setup
- [x] Buat `package.json` & install dependensi terbaru yang aman (`next`, `react`, `react-dom`, `lucide-react`, `chart.js`, `react-chartjs-2`, `tailwindcss`, `postcss`, `autoprefixer`, `eslint`, `eslint-config-next`) — Plain JS only, tanpa TypeScript.
- [x] Konfigurasi `next.config.mjs` dengan security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`) dan PWA config.
- [x] Konfigurasi `tailwind.config.mjs`, `postcss.config.mjs`, `eslint.config.mjs`, `jsconfig.json`.
- [x] Buat `.env.example`, `.gitignore` (memuat `.env*.local`, `.env`, `node_modules/`, `.next/`), dan `public/manifest.json` + `public/sw.js` + `public/icons/`.
- [x] Buat `app/globals.css` (Light Mode Only, palet `#FAF9F6`, `#FFFFFF`, `#E8E5DF`, `#2B2A29`, `#6E6A65`, Terracotta `#D96B43`, Sage `#4E7A65`).

## Phase 2: Core Engine (`lib/` & `context/`)
- [x] `lib/formatters.js` (`formatRupiah`, `parseRupiah`, `formatDateID`, `getTodayISO`, dll.)
- [x] `lib/defaultData.js` (initial seed data bersih sesuai skema `data.json` di `specs.md`)
- [x] `lib/imageCompressor.js` (Canvas resizer/compressor maks. lebar 1080px, JPEG quality 0.75)
- [x] `lib/driveSync.js` (OAuth GIS client-side, find/create folder `life-app/` & `photos/`, read/write `data.json`, upload/fetch photos)
- [x] `lib/calendarAggregator.js` (gabungkan jadwal dari 6 modul: To-Do, Kids, Travel, Projects, Exercise, Health)
- [x] `lib/aiInsights.js` (rule-based smart suggestions untuk 11 modul + opsional Gemini API integration jika key diisi)
- [x] `context/AppContext.jsx` (Global state, `localStorage` `life_app_cache`, debounced auto-sync 2.5s, toast/sync status, backup JSON & export CSV)

## Phase 3: UI Shell & Shared Components
- [x] `app/layout.js` (Root layout, Google Identity Services script, PWA meta tags, `AppProvider`)
- [x] `components/layout/SyncBadge.jsx` (Badge status Drive: Tersimpan / Menyimpan... / Perlu Sync + 1-klik refresh)
- [x] `components/layout/Sidebar.jsx` (Desktop `w-64`, 3 Pilar + tombol Catat Cepat `+` Terracotta `#D96B43`)
- [x] `components/layout/MobileNav.jsx` (Bottom Nav: Beranda, Finance, Daily, Semua + FAB `+` Terracotta + Drawer 11 modul)
- [x] `components/common/RupiahInput.jsx` (Masking `Rp 150.000` real-time, simpan integer)
- [x] `components/common/PhotoUploader.jsx` (Kompresi client-side + upload ke Drive / preview lokal)
- [x] `components/common/PhotoLightbox.jsx` (Modal zoom full-screen)
- [x] `components/common/AICard.jsx` (Kartu Saran AI per modul)
- [x] `components/common/SearchBar.jsx`
- [x] `components/common/QuickAddModal.jsx` (Modal Catat Cepat Global dari tombol `+` Terracotta)
- [x] `components/modules/SettingsModal.jsx` (Pengaturan nama, Google Drive connect/sync, Gemini API key opsional, Download Backup JSON, Export Finance/Obat CSV)
- [x] `app/page.js` (Shell utama: Sidebar, Mobile Nav, Header + SyncBadge, Router 12 view)

## Phase 4: Beranda & Modul Harian
- [x] `components/modules/HomeModule.jsx` (Beranda: Kalender Reminder Bulanan Interaktif 6 modul + klik tanggal agenda + tombol Buka → + ringkasan cepat hari ini)
- [x] `components/modules/FinanceModule.jsx` (3 Sub-Tab: Ringkasan & Harian dg 2 Chart + inline input cepat + modal Struk; Pos Anggaran editable dg 24 ikon & 8 warna; Dompet & Riwayat kustom penuh)
- [x] `components/modules/TodoModule.jsx` (Pengelompokan per hari/tanggal, prioritas, status selesai, recurring, Search, Grafik progres, Saran AI)
- [x] `components/modules/HealthModule.jsx` (Library Obat + foto kemasan + exp reminder, Daftar Alergi + severity, Riwayat Sakit + foto resep/lab + Kalender, Search, Grafik, Saran AI)
- [x] `components/modules/FoodPrepModule.jsx` (Meal planner mingguan, bank resep + foto masakan, grocery list checklist, Search, Grafik statistik, Saran AI)

## Phase 5: 7 Modul Lainnya
- [x] `components/modules/ExerciseModule.jsx` (Log olahraga + foto, Target Olahraga Dinamis satuan bebas, Search, Grafik durasi, Saran AI)
- [x] `components/modules/HomeUpgradeModule.jsx` (Rencana renovasi/perabot, estimasi & tabungan Rupiah, tombol `+ Tabung 100rb`, status, foto referensi, Search, Grafik, Saran AI)
- [x] `components/modules/KidsModule.jsx` (Jadwal imunisasi/dokter ke Kalender, milestone, kebutuhan anak, foto momen, Search, Grafik per kategori, Saran AI)
- [x] `components/modules/TravelModule.jsx` (Multi-trip dinamis, tanggal ke Kalender, status, bujet vs realisasi Rupiah, Itinerary, Packing Checklist, Galeri Foto/Tiket, Search, Grafik, Saran AI)
- [x] `components/modules/BooksModule.jsx` (Cover buku, status, total halaman, tombol `+10 Hal`, kutipan/ulasan, Search, Grafik status baca, Saran AI)
- [x] `components/modules/ProjectsModule.jsx` (Deadline ke Kalender, sub-tasks checklist, progress bar otomatis, foto progres, Search, Grafik, Saran AI)
- [x] `components/modules/NotesModule.jsx` (Catatan cepat dengan tag/kategori, foto, Search instan, Grafik per tag, Saran AI)

## Phase 6: Audit, Verifikasi & Deploy Prep
- [x] Jalankan `npm.cmd run lint` dan perbaiki semua error/warning.
- [x] Jalankan `npm.cmd run build` untuk memastikan produksi build sukses 100% tanpa error.
- [x] Jalankan `npm.cmd audit` untuk memastikan tidak ada CVE aktif.
- [x] Update `TASKS.md` dan `specs.md` checklist status.
- [ ] (Manual User / Opsional) Push ke GitHub, deploy ke Vercel, set `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, daftarkan domain di Google Cloud Console.
