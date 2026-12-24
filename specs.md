# life-app — Personal Life OS (`specs.md`)

**life-app** adalah aplikasi web **Personal Life OS** berbasis **Progressive Web App (PWA)** yang dirancang khusus untuk pencatatan harian yang nyaman di HP maupun desktop. Aplikasi berjalan 100% *serverless* (hosting gratis di **Vercel**) dengan database pribadi di **Google Drive** (`life-app/data.json` + folder `photos/`).

---

## 1. Tech Stack & Aturan Teknis (Strict)

* **Nama Aplikasi:** `life-app`
* **Framework:** Next.js (App Router) — **Plain JavaScript (`.js` / `.jsx`) ONLY. Dilarang menggunakan TypeScript (`.ts` / `.tsx`).**
* **Styling:** Tailwind CSS (Utility-first, Light Mode Only).
* **Icons:** `lucide-react`
* **Charts:** `chart.js` + `react-chartjs-2`
* **Database & Storage:** Google Drive API v3 (OAuth 2.0 via Google Identity Services, scope `https://www.googleapis.com/auth/drive.file`).
* **Hosting & CI/CD:** GitHub → Vercel (Free Tier, auto-deploy on push to `main`).
* **PWA:** `public/manifest.json` + Service Worker ringan agar dapat di-install ke Home Screen HP (Android/iOS).

### Versi Dependensi Aman & Terpatch (Security-First)
> **Aturan Keamanan:** Selalu install versi *latest patched* saat inisialisasi project (`npm install next@latest react@latest react-dom@latest`) dan jalankan `npm audit` sebelum deploy untuk memastikan tidak ada celah keamanan (CVE) aktif.

```json
{
  "name": "life-app",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "next": "^15.3.0",
    "react": "^19.1.0",
    "react-dom": "^19.1.0",
    "lucide-react": "^0.475.0",
    "chart.js": "^4.4.8",
    "react-chartjs-2": "^5.3.0"
  },
  "devDependencies": {
    "tailwindcss": "^3.4.17",
    "postcss": "^8.5.0",
    "autoprefixer": "^10.4.20",
    "eslint": "^9.20.0",
    "eslint-config-next": "^15.3.0"
  }
}
```
*(Saat menjalankan `npx create-next-app@latest life-app`, pilih: **No** TypeScript, **Yes** ESLint, **Yes** Tailwind CSS, **Yes** App Router, **No** `src/` directory).*

---

## 2. Keamanan, `.env`, & Persiapan GitHub / Vercel

### Aturan Credentials & Environment Variables
1. **Jangan pernah** meng-commit `.env.local` atau `.env` ke GitHub. Pastikan `.gitignore` memuat `.env*.local` dan `.env`.
2. Aplikasi ini menggunakan **100% Client-Side OAuth (GIS)**, sehingga **tidak membutuhkan `Client Secret`** di kode frontend. Hanya `Client ID` yang dipakai.
3. Simpan template di `.env.example` (aman di-push ke GitHub):

```env
# .env.example
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_oauth_client_id.apps.googleusercontent.com
NEXT_PUBLIC_APP_NAME="life-app"
# Opsional: Aktifkan opsi input Gemini API Key di menu Pengaturan
NEXT_PUBLIC_ENABLE_GEMINI_OPTION=true
```

4. Buat file `.env.local` di lokal Anda (jangan di-commit) dan masukkan nilai yang sama di **Vercel → Project Settings → Environment Variables**.
5. Setelah deploy ke Vercel, tambahkan URL produksi (contoh: `https://life-app.vercel.app`) ke **Google Cloud Console → Google Auth Platform → Clients → Authorized JavaScript origins**.

### Security Headers (`next.config.mjs`)
Wajib menerapkan header keamanan di `next.config.mjs`:
* `X-Frame-Options: DENY` (anti clickjacking)
* `X-Content-Type-Options: nosniff` (anti MIME sniffing)
* `Referrer-Policy: strict-origin-when-cross-origin`
* `Permissions-Policy: camera=(self), microphone=(), geolocation=()`
* **Anti-XSS:** Dilarang menggunakan `dangerouslySetInnerHTML` di seluruh komponen React.

---

## 3. Panduan UI/UX (Minimalis, Terang, Hangat)

* **Tema:** **Light Mode Only**, bersih, lega, tanpa efek Neumorphism atau dekorasi berlebihan.
* **Palet Warna:**
  * Background Utama: `#FAF9F6` (Warm Off-White)
  * Surface / Card: `#FFFFFF` dengan border halus `#E8E5DF`
  * Teks Utama: `#2B2A29` | Teks Sekunder: `#6E6A65`
  * **Tombol Catat Cepat Global (`+`):** **Terracotta (`#D96B43`)**, hover `#C25A34`, **wajib menggunakan ikon tanda Plus (`+`) yang tegas**.
  * **Tombol Aksi di Masing-Masing Menu:** **Sage Green (`#4E7A65`)**, hover `#3F6553` (membedakan jelas antara aksi global vs aksi spesifik modul).
  * Warna Status: Sukses `#4E7A65`, Peringatan `#D99B26`, Bahaya/Alergi `#C84B31`.
* **Navigasi Responsif (`h-screen w-full`):**
  * **Desktop:** Sidebar kiri ramping (`w-64`) dengan pengelompokan 3 Pilar + tombol **Catat Cepat (`+`)** Terracotta.
  * **Mobile:** Bottom Navigation Bar (4 ikon utama: *Beranda, Finance, Daily, Semua*) + Floating Action Button **`+`** Terracotta + Drawer **Semua Modul (11)** yang ramah ibu jari.
* **Masking Rupiah Otomatis (`RupiahInput.jsx`):**
  * Seluruh input nominal uang (Finance, Dompet, Pos Anggaran, Home Upgrade, Travel) otomatis memformat ketikan menjadi `Rp 150.000` secara *real-time*, namun menyimpan nilai integer bersih (`150000`) ke state/JSON.
* **Upload Foto & Lightbox (`PhotoUploader.jsx` & `PhotoLightbox.jsx`):**
  * Gambar dari galeri/kamera HP dikompres otomatis di browser (maks. lebar `1080px`, JPEG quality `0.75`) via `<canvas>`, lalu diunggah ke Google Drive `life-app/photos/`.
  * Klik foto di mana saja membuka Lightbox full-screen.

---

## 4. Arsitektur Penyimpanan Google Drive (`lib/driveSync.js`)

* **Struktur Folder di Google Drive Pengguna:**
  * `life-app/`
    * `data.json` (seluruh data 11 modul)
    * `photos/` (file `.jpg` terkompresi)
* **Pola Local-First + Debounced Auto-Sync:**
  1. Saat dibuka, muat data instan dari `localStorage` (`life_app_cache`).
  2. Jika token Google aktif, cek `modifiedTime` file `data.json` di Drive; tarik versi terbaru jika lebih baru dari cache lokal.
  3. Setiap perubahan state langsung tersimpan ke `localStorage`, lalu memicu **debounced auto-sync (2.5 detik)** untuk `PATCH` ke `data.json` di Drive.
  4. Tampilkan badge status di header: *Tersimpan di Google Drive* / *Menyimpan...* / *Perlu Sync* (1-klik refresh izin jika token 1 jam expired).
* **Backup & Export:** Sediakan tombol **Download Backup JSON** dan **Export Finance/Obat ke CSV** di menu Pengaturan.

---

## 5. Spesifikasi Lengkap 11 Modul + Beranda

### 0. Beranda (Dashboard Hari Ini & Kalender Terpadu)
* **Kalender Reminder Bulanan Interaktif:** Otomatis menarik dan menggabungkan jadwal/tanggal dari 6 modul (**To-Do List, Kids/Parenting, Travel, Projects, Exercise, dan Obat & Kesehatan**) dengan titik warna per modul. Klik tanggal menampilkan panel agenda hari itu dengan tombol **Buka →** langsung ke modul terkait.
* Ringkasan cepat hari ini: Tugas hari ini, Pengeluaran hari ini, Olahraga minggu ini, dan Total Saldo.

### Pilar 1: Daily & Wellness
1. **To-Do List**
   * Pengelompokan tugas jelas **per hari/tanggal** (*Hari Ini, Besok, Kemarin*, atau tanggal kustom) + filter cepat per hari.
   * Prioritas, status selesai, *recurring* sederhana, Search, Grafik progres, Saran AI.
2. **Food Prep**
   * Meal planner mingguan (Sarapan/Siang/Malam), bank resep sederhana + **Upload Foto Masakan**, daftar belanja (*grocery list*) dengan checklist, Search, Grafik statistik, Saran AI.
3. **Exercise**
   * Log olahraga (jenis, durasi, catatan, tanggal, **Upload Foto**) + **Target Olahraga Dinamis** (tambah, edit progres, hapus target sendiri dengan satuan bebas: *sesi, menit, km*).
   * Search, Grafik durasi olahraga, Saran AI.
4. **Obat & Kesehatan** *(Modul ke-11)*
   * **Library Obat:** Nama obat, kegunaan/untuk apa, dosis/aturan pakai, untuk siapa (Dewasa/Anak/Keluarga), tanggal kadaluarsa, **Upload Foto Kemasan**.
   * **Daftar Alergi:** Pemicu alergi, untuk siapa, tingkat keparahan (*Ringan/Sedang/Berat*), reaksi & penanganan.
   * **Riwayat Sakit:** Tanggal (terhubung ke Kalender Beranda), siapa yang sakit, diagnosis/keluhan, obat yang diminum, dokter/klinik, **Upload Foto Resep/Lab**.
   * Search, Grafik ringkasan kesehatan, Saran AI (termasuk pengingat obat mendekati kadaluarsa).

### Pilar 2: Home & Family
5. **Finance** *(3 Sub-Tab)*
   * **Sub-Tab 1 — Ringkasan & Harian:**
     * Bagian atas: **2 Grafik Ringkas** — (1) **Pemasukan vs Pengeluaran** dan (2) **Tren Pengeluaran** dengan toggle **Tren 7 Hari / Tren Per Bulan (6 Bln)** *(tanpa Target Harian)*.
     * Bagian bawah: **Pengeluaran Harian** dengan **bar input cepat langsung (inline)** (nama belanja, nominal masking Rupiah, pilih pos, pilih dompet, tombol Sage **Catat**) + tombol **+ Detail & Struk** (modal dengan **Upload Foto Struk**) + filter tanggal.
   * **Sub-Tab 2 — Pos Anggaran:**
     * **Pos Anggaran Editable & Customizable:** Tambah, edit, hapus pos dengan **Icon Picker (24 ikon)**, **pilihan 8 warna aksen**, dan batas anggaran bulanan (masking Rupiah) + progress bar pemakaian.
   * **Sub-Tab 3 — Dompet & Riwayat:**
     * **Dompet/Rekening Kustom Penuh:** Tambah, edit (nama, saldo, ikon, warna), dan hapus dompet (min. 1 dompet). Saldo otomatis berubah saat transaksi dicatat/dihapus.
     * Riwayat transaksi lengkap dengan filter tipe, pos, dompet, dan Search.
   * Saran AI membaca pola pengeluaran & batas pos.
6. **Home Upgrade**
   * Daftar rencana renovasi/beli perabot, estimasi biaya & tabungan terkumpul (masking Rupiah), tombol cepat `+ Tabung 100rb`, status (*Ide, Nabung, Proses, Selesai*), **Upload Foto Referensi**, Search, Grafik progres, Saran AI.
7. **Kids / Parenting**
   * Jadwal imunisasi/dokter (terhubung ke Kalender Beranda), catatan *milestone* tumbuh kembang, kebutuhan anak, **Upload Foto Momen**, Search, Grafik per kategori, Saran AI.
8. **Travel (Multi-Trip Dinamis)**
   * Mendukung **banyak destinasi liburan** (tambah/edit/hapus trip) dengan tanggal mulai (terhubung ke Kalender Beranda), status (*Ide, Akan Datang, Selesai*), bujet vs realisasi (masking Rupiah).
   * Setiap trip memiliki **Itinerary**, **Packing Checklist**, dan **Galeri Foto/Tiket** terpisah.
   * Search, Grafik realisasi bujet, Saran AI per trip aktif.

### Pilar 3: Mind & Growth
9. **Books**
   * Tambah/edit/hapus buku beserta **Upload Cover Buku**, status (*Ingin Dibaca, Sedang Dibaca, Selesai*), total halaman, tombol cepat **`+10 Hal`**, kutipan/ulasan, Search, Grafik status baca, Saran AI.
10. **Projects**
    * Proyek pribadi dengan *deadline* (terhubung ke Kalender Beranda), *sub-tasks* checklist, progress bar otomatis, **Upload Foto Progres**, Search, Grafik progres, Saran AI.
11. **Notes**
    * Catatan cepat bebas dengan *tag/kategori*, **Upload Foto**, Search instan, Grafik catatan per tag, Saran AI.

---

## 6. Skema `data.json` (Ringkasan Struktur Utama)

```json
{
  "version": "1.0.0",
  "updatedAt": "2026-12-24T10:00:00.000Z",
  "settings": {
    "userName": "Istri",
    "geminiApiKey": ""
  },
  "finance": {
    "wallets": [{ "id": "w1", "name": "BCA Utama", "balance": 8450000, "icon": "landmark", "color": "sky" }],
    "categories": [{ "id": "cat_dapur", "name": "Belanja Dapur", "icon": "🛒", "color": "emerald", "limit": 2500000 }],
    "transactions": [{ "id": "tx1", "date": "2026-12-24", "type": "expense", "title": "Belanja Sayur", "amount": 115000, "categoryId": "cat_dapur", "walletId": "w1", "photoId": null }]
  },
  "todos": [{ "id": "t1", "date": "2026-12-24", "title": "Belanja sayur", "priority": "Tinggi", "recurring": "Mingguan", "done": false }],
  "food": { "planner": [], "recipes": [], "groceries": [] },
  "exercise": {
    "streak": 3,
    "targets": [{ "id": "et1", "name": "Sesi Olahraga Mingguan", "current": 2, "goal": 4, "unit": "sesi" }],
    "logs": []
  },
  "health": {
    "meds": [],
    "allergies": [],
    "illnesses": []
  },
  "homeUpgrade": [],
  "kids": [],
  "travel": [],
  "books": [],
  "projects": [],
  "notes": []
}
```

---

## 7. Struktur Folder Project (Clean Code, Plain JS)

```text
life-app/
├── public/
│   ├── manifest.json
│   └── icons/
├── app/
│   ├── layout.js                 # Root layout + Google Identity script + AppProvider
│   ├── page.js                   # Shell utama (Sidebar, Mobile Nav, Router modul)
│   └── globals.css               # Tailwind + custom scrollbars & variabel warna
├── components/
│   ├── layout/
│   │   ├── Sidebar.jsx
│   │   ├── MobileNav.jsx
│   │   └── SyncBadge.jsx
│   ├── common/
│   │   ├── RupiahInput.jsx       # Masking Rupiah otomatis
│   │   ├── PhotoUploader.jsx     # Kompresi client-side + upload Drive
│   │   ├── PhotoLightbox.jsx     # Zoom modal foto
│   │   ├── AICard.jsx            # Kartu Saran AI per modul
│   │   ├── QuickAddModal.jsx     # Modal Catat Cepat (Terracotta +)
│   │   └── SearchBar.jsx
│   └── modules/
│       ├── HomeModule.jsx        # Beranda + Kalender Terpadu
│       ├── FinanceModule.jsx
│       ├── TodoModule.jsx
│       ├── FoodPrepModule.jsx
│       ├── ExerciseModule.jsx
│       ├── HealthModule.jsx      # Obat, Alergi, Riwayat Sakit
│       ├── HomeUpgradeModule.jsx
│       ├── KidsModule.jsx
│       ├── TravelModule.jsx
│       ├── BooksModule.jsx
│       ├── ProjectsModule.jsx
│       └── NotesModule.jsx
├── context/
│   └── AppContext.jsx            # Global state + localStorage + debounced Drive sync
├── lib/
│   ├── driveSync.js              # OAuth GIS, find/create folder, read/write data.json, upload/fetch photos
│   ├── imageCompressor.js        # Canvas image resizer/compressor (max 1080px JPEG)
│   ├── formatters.js             # formatRupiah, parseRupiah, formatDateID
│   ├── calendarAggregator.js     # Gabungkan jadwal dari 6 modul untuk Beranda
│   ├── aiInsights.js             # Rule-based smart suggestions untuk 11 modul
│   └── defaultData.js            # Initial seed data bersih
├── .env.example
├── .gitignore
├── next.config.mjs               # Security headers & PWA config
├── package.json
└── specs.md
```

---

## 8. Implementation Task Tracker

- [x] **Phase 1: Init & Security Setup** — Buat project Next.js `life-app` (Plain JS, Tailwind), pasang security headers di `next.config.mjs`, siapkan `.env.example`, `.gitignore`, dan `public/manifest.json`.
- [x] **Phase 2: Core Engine** — Bangun `lib/driveSync.js`, `lib/imageCompressor.js`, `lib/formatters.js`, `lib/defaultData.js`, dan `context/AppContext.jsx` (Local-First + Auto-Sync).
- [x] **Phase 3: UI Shell & Shared Components** — Bangun `Sidebar.jsx`, `MobileNav.jsx`, `SyncBadge.jsx`, `RupiahInput.jsx`, `PhotoUploader.jsx`, `PhotoLightbox.jsx`, `AICard.jsx`, dan `QuickAddModal.jsx` (tombol `+` Terracotta vs aksi modul Sage).
- [x] **Phase 4: Beranda & Modul Harian** — Bangun `HomeModule.jsx` (Kalender Terpadu), `FinanceModule.jsx` (3 sub-tab + inline daily expense + 2 chart), `TodoModule.jsx` (per hari), `HealthModule.jsx` (Obat, Alergi, Riwayat Sakit), dan `FoodPrepModule.jsx`.
- [x] **Phase 5: 7 Modul Lainnya** — Bangun `ExerciseModule.jsx` (target dinamis), `HomeUpgradeModule.jsx`, `KidsModule.jsx`, `TravelModule.jsx` (multi-trip), `BooksModule.jsx`, `ProjectsModule.jsx`, dan `NotesModule.jsx`.
- [ ] **Phase 6: Audit & Deploy** — `npm audit` (0 CVE), `npm run lint`, dan `npm run build` sudah lulus; tinggal push ke GitHub, deploy ke Vercel, set `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, lalu daftarkan domain Vercel di Google Cloud Authorized JavaScript Origins.