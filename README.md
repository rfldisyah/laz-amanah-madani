# LAZ Amanah Madani Kota Pekanbaru

<p>
  <img src="https://img.shields.io/badge/PHP-8.3%2B-777BB4?style=for-the-badge&logo=php&logoColor=white" alt="PHP 8.3+" />
  <img src="https://img.shields.io/badge/Laravel-13.x-FF2D20?style=for-the-badge&logo=laravel&logoColor=white" alt="Laravel 13" />
  <img src="https://img.shields.io/badge/Inertia.js-3.8-9553E9?style=for-the-badge&logo=inertia&logoColor=white" alt="Inertia.js" />
  <img src="https://img.shields.io/badge/React-19.x-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-7.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4.0-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/Vite-8.x-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/MySQL-RDBMS-4479A1?style=for-the-badge&logo=mysql&logoColor=white" alt="MySQL" />
</p>

Sistem informasi pengelolaan **Zakat, Infak, Sedekah, dan Wakaf (ZISWAF)** berbasis **Database-Centric RDBMS** dengan **Portal Transparansi Publik** dan **Dashboard Operasional Internal** untuk **LAZ Amanah Madani Kota Pekanbaru**.

---

## Ringkasan Proyek

Aplikasi ini dibangun untuk menjaga akuntabilitas pengelolaan dana umat secara menyeluruh—mulai dari pencatatan setoran muzaki, verifikasi kelayakan mustahik 8 Asnaf melalui survei lapangan, pengajuan & otorisasi SK penyaluran, hingga pelaporan publik real-time dengan penyamaran identitas mustahik.

### Fitur Utama
- **Portal Transparansi Publik (`/`)**
  - **Ringkasan Kas Lembaga Real-Time**: Total saldo tersedia, total terhimpun, total tersalurkan, serta rasio penyaluran lintas akad (*Zakat*, *Infak & Sedekah*, *Wakaf*).
  - **Profil & Visi Misi Lembaga**: Pengenalan lembaga serta arah layanan wilayah Kota Pekanbaru dan Provinsi Riau.
  - **Etalase Program Penyaluran Aktif**: Program yang terikat langsung dengan kantong dana dan akad syariahnya.
  - **Direktori Rekening Resmi**: Pengelompokan rekening bank resmi per akad (*Zakat*, *Infak & Sedekah*, *Wakaf*) lengkap dengan tombol salin nomor rekening.
  - **Kalkulator Zakat Interaktif**: Simulasi perhitungan Zakat Penghasilan dan Zakat Maal berbasis nisab setara 85 gram emas.
  - **Tata Cara, FAQ & Landasan Syariah/Hukum**: Panduan berzakat, dalil Al-Qur'an, serta dasar hukum UUD 1945 & UU No. 23 Tahun 2011.
  - **Grafik Distribusi 8 Asnaf & Tabel Transparansi**: Proporsi penyaluran 8 golongan Asnaf, pengawasan porsi Amil (maksimal 12,5%), dan riwayat penyaluran dengan penyamaran NIK/nama mustahik.
  - **Layanan Konsultasi WhatsApp & Tema Gelap/Terang**: Tombol konsultasi langsung ke narahubung resmi serta dukungan mode terang/gelap di seluruh halaman.

- **Dashboard Operasional Internal (`/dashboard`)**
  - **Manajemen Data Muzaki (`/muzaki`)**: Pendaftaran dan pembaruan data donatur perorangan (NIK) maupun lembaga (NPWP).
  - **Catat Penghimpunan (`/penghimpunan`)**: Pencatatan setoran masuk dengan validasi kesesuaian rekening & akad di RDBMS serta penerbitan nomor kuitansi.
  - **Mustahik & Survei Verifikasi (`/mustahik`)**: Pendaftaran calon penerima manfaat dan pengesahan status kelayakan (`LAYAK` / `TIDAK_LAYAK`) beserta masa berlaku survei 1 tahun.
  - **Draft SK & Otorisasi Penyaluran (`/penyaluran`, `/penyaluran/otorisasi`)**: Pembuatan Draft SK, penambahan daftar penerima layak, pengesahan SK oleh pejabat berbeda (*maker-checker*), hingga pencairan dana.
  - **Administrasi & Pengawasan (`/admin/master`, `/admin/mutasi`, `/admin/audit`)**: Pengelolaan master program/rekening/jenis dana/staf, penelusuran buku besar mutasi kas terpartisi per tahun (`2024`, `2025`, `2026`, `2027+`), serta pemantauan Audit Trail *read-only*.

---

## Alur Kerja & Arsitektur Database-Centric

Seluruh aturan bisnis kritis dan transaksi finansial dieksekusi secara atomik di tingkat database (`db_laz_amanah_madani`) melalui **Stored Procedures**, **Triggers**, **Views**, dan **Partitioning**:

```mermaid
flowchart LR
    A["1. Muzaki Setor ZISWAF"] --> B["sp_catat_penghimpunan()"]
    B --> C["Saldo Kantong & Mutasi Kas Terpartisi"]
    D["2. Calon Mustahik"] --> E["sp_verifikasi_mustahik()"]
    E --> F["Status LAYAK (Berlaku 1 Tahun)"]
    C --> G["3. Draft SK Penyaluran"]
    F --> G
    G --> H["sp_setujui_penyaluran() (Pengaju ≠ Penyetuju)"]
    H --> I["sp_cairkan_penyaluran() (Anti-Minus & Cek Kuota Amil ≤ 12,5%)"]
    I --> J["Portal Transparansi Publik & Log Audit"]
```

### Kontrol & Guardrail Otomatis
1. **Pemisahan Rekening & Akad**: Dana Zakat tidak dapat dicatat atau dicairkan melalui rekening Infak/Wakaf (dan sebaliknya).
2. **Validitas Mustahik**: Dana Zakat hanya dapat disalurkan kepada mustahik berstatus `LAYAK` yang masa surveinya masih aktif.
3. **Batas Hak Amil Maksimal 12,5%**: Penyaluran untuk golongan `AMIL` ditolak otomatis oleh trigger/procedure apabila melebihi 12,5% dari total penghimpunan zakat.
4. **Pemisahan Tugas (*Segregation of Duties*)**: Pembuat Draft SK (`id_pengaju`) tidak diperbolehkan menyetujui SK-nya sendiri.
5. **Anti-Minus Saldo & Audit Otomatis**: Pencairan mengunci baris saldo (`saldo_dana`) dan seluruh perubahan sensitif tercatat otomatis di `log_audit`.

### Hak Akses Peran (RBAC)
| Peran (`peran`) | Kewenangan Utama |
| :--- | :--- |
| `petugas_penghimpunan` | Kelola data muzaki, catat setoran penghimpunan, buat Draft SK & isi penerima |
| `verifikator` | Daftarkan calon mustahik, input berita acara survei & verifikasi kelayakan, buat Draft SK |
| `manajer_penyaluran` | Periksa rincian SK, setujui SK (`DRAFT` → `DISETUJUI`), dan eksekusi pencairan dana |
| `admin_sistem` | Akses penuh seluruh modul operasional, Master Data Lembaga, Buku Besar Terpartisi, dan Audit Trail |

---

## Tech Stack & Library

<p>
  <img src="https://img.shields.io/badge/PHP-777BB4?style=flat-square&logo=php&logoColor=white" alt="PHP" />
  <img src="https://img.shields.io/badge/Laravel-FF2D20?style=flat-square&logo=laravel&logoColor=white" alt="Laravel" />
  <img src="https://img.shields.io/badge/Inertia.js-9553E9?style=flat-square&logo=inertia&logoColor=white" alt="Inertia.js" />
  <img src="https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Framer_Motion-0055FF?style=flat-square&logo=framer&logoColor=white" alt="Framer Motion" />
  <img src="https://img.shields.io/badge/GSAP-88CE02?style=flat-square&logo=greensock&logoColor=black" alt="GSAP" />
  <img src="https://img.shields.io/badge/Lucide_Icons-F56565?style=flat-square&logo=lucide&logoColor=white" alt="Lucide Icons" />
  <img src="https://img.shields.io/badge/MySQL-4479A1?style=flat-square&logo=mysql&logoColor=white" alt="MySQL" />
  <img src="https://img.shields.io/badge/PHPUnit-3C9CD7?style=flat-square&logo=php&logoColor=white" alt="PHPUnit" />
</p>

### Backend
| Paket | Versi | Kegunaan |
| :--- | :--- | :--- |
| **PHP** | `^8.3` | Runtime bahasa sisi server |
| **Laravel Framework** | `^13.17` | Framework web, routing, autentikasi, dan middleware RBAC |
| **Inertia.js Laravel** | `^3.8` | Jembatan SPA monolith antara controller Laravel dan komponen React |
| **PHPUnit** | `^12.5.12` | Pengujian fitur & integrasi |
| **Laravel Pint** | `^1.27` | Formatter kode PHP |

### Frontend & UI
| Paket | Versi | Kegunaan |
| :--- | :--- | :--- |
| **React & React DOM** | `^19.3.1` | Pustaka antarmuka pengguna berbasis komponen |
| **@inertiajs/react** | `^2.3.29` | Adapter klien Inertia untuk navigasi dan manajemen form |
| **TypeScript** | `^7.0.2` | Pengetikan statis untuk seluruh komponen dan tipe database |
| **Tailwind CSS & @tailwindcss/vite** | `^4.0.0` | Utilitas CSS v4 berbasis `@theme` & mode gelap/terang |
| **Vite & laravel-vite-plugin** | `^8.0.0` / `^3.1` | Bundler aset produksi & pengemasan font |
| **Framer Motion** | `^14.14.0` | Animasi transisi halaman, modal, dropdown, dan micro-interactions |
| **GSAP & @gsap/react** | `^3.15.1` / `^2.1.2` | Animasi masuk Hero dan *scroll-reveal* berbasis `ScrollTrigger` |
| **Lenis** | `^1.3.29` | *Smooth scrolling* pada halaman publik |
| **Lucide React** | `^1.82.0` | Set ikon vektor konsisten |
| **Bunny Fonts** *(via Vite)* | — | Font `Plus Jakarta Sans`, `Inter`, `JetBrains Mono`, dan `Playfair Display` |

---

## Struktur Folder

```text
.
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── Auth/LoginController.php
│   │   │   ├── Public/LandingTransparansiController.php
│   │   │   ├── AdminMasterController.php
│   │   │   ├── DashboardController.php
│   │   │   ├── MustahikVerifikasiController.php
│   │   │   ├── PenghimpunanController.php
│   │   │   └── PenyaluranController.php
│   │   └── Middleware/
│   │       ├── CheckLazRole.php
│   │       └── HandleInertiaRequests.php
│   └── Models/                       # Model Eloquent sesuai tabel db_laz_amanah_madani
├── resources/
│   ├── css/app.css                   # Konfigurasi Tailwind v4, token tema & mode gelap
│   ├── views/app.blade.php           # Root template + inisialisasi tema awal
│   └── js/
│       ├── Components/
│       │   ├── ui/                   # CustomSelect, ThemeToggle
│       │   └── zakat/                # DistribusiAsnafChart, KalkulatorZakat,
│       │                             # LandasanHukumCards, RekeningDirectory, TabelTransparansiPublik
│       ├── Layouts/
│       │   ├── PublicLayout.tsx      # Navbar dropdown, Lenis smooth scroll, WA & Footer
│       │   └── DashboardLayout.tsx   # Sidebar sticky #1E3B2F & topbar operasional
│       ├── Pages/
│       │   ├── Public/Home.tsx       # Landing Page & Portal Transparansi Publik
│       │   ├── Auth/Login.tsx        # Halaman login staf internal
│       │   ├── Dashboard/            # Index (Ringkasan Saldo) & Panduan
│       │   ├── Muzaki/Index.tsx
│       │   ├── Penghimpunan/Index.tsx
│       │   ├── Mustahik/Index.tsx
│       │   ├── Penyaluran/           # Index (Draft SK) & Approval (Otorisasi & Pencairan)
│       │   └── Admin/                # MasterData, BukuBesar, AuditTrail
│       ├── lib/                      # formatters.ts & kontak.ts
│       └── types/database.ts         # Interface TypeScript presisi kolom RDBMS
├── routes/web.php                    # Definisi route publik & proteksi peran RBAC
└── tests/Feature/                    # Pengujian fitur per modul & portal transparansi
```

---

## Instalasi & Pengembangan

### Prasyarat
- PHP `>= 8.3` dengan ekstensi MySQL/PDO
- Composer, Node.js, dan npm
- Database MySQL/MariaDB `db_laz_amanah_madani` yang sudah terpasang beserta Stored Procedures, Triggers, Views, dan partisi `mutasi_dana`

### Langkah Menjalankan Secara Lokal
```bash
# 1. Instal dependensi backend & frontend
composer install
npm install

# 2. Salin konfigurasi lingkungan & sesuaikan koneksi DB
cp .env.example .env
php artisan key:generate

# 3. Build aset produksi atau jalankan mode pengembangan
npm run build
# atau untuk development:
npm run dev
php artisan serve
```

---

## Akun Sistem (Login Staf Internal)

Akses panel operasional melalui halaman **`/login`** menggunakan kredensial berikut:

| Peran (`peran`) | Nama Lengkap | Username | Password | Akses Utama |
| :--- | :--- | :--- | :--- | :--- |
| `admin_sistem` | H. Ahmad Zulkarnain, M.Kom. | `ahmad.admin` | `ahmad123` | Master Data, Buku Besar, Audit Trail |
| `petugas_penghimpunan` | Rizky Pratama, S.Ak. | `rizky.himpun` | `rizky123` | Data Muzaki, Penghimpunan Dana, Draft SK |
| `petugas_penghimpunan` | Nadia Putri Utami, S.E.Sy. | `nadia.himpun` | `nadia123` | Data Muzaki, Penghimpunan Dana, Draft SK |
| `verifikator` | Ust. Farhan Al-Hafidz, Lc. | `farhan.verif` | `farhan123` | Verifikasi Kelayakan & Status Mustahik |
| `verifikator` | Siti Rahmawati, S.E. | `siti.verif` | `siti123` | Verifikasi Kelayakan & Status Mustahik |
| `manajer_penyaluran` | Drs. H. Hendra Gunawan | `hendra.manajer` | `hendra123` | Approval SK Penyaluran & Pencairan Dana |

> **Catatan Keamanan:** Kredensial di atas ditujukan untuk kebutuhan demo, pengujian, dan pengembangan lokal. Segera ganti seluruh password akun sebelum digunakan di lingkungan produksi.

---

## Panduan Alur Tambah Data Manual (Sesuai Peran)

Untuk menguji atau mengoperasikan sistem secara manual melalui antarmuka Dashboard (`/login` → `/dashboard`), ikuti urutan peran berikut:

1. **Tahap 1 — Petugas Penghimpunan (`rizky.himpun` / `rizky123`):**
   - Buka menu **Data Muzaki (`/muzaki`)** → klik **Tambah Muzaki** untuk mendaftarkan donatur/wajib zakat baru.
   - Buka menu **Catat Penghimpunan (`/penghimpunan`)** → isi formulir setoran masuk (Nomor Kuitansi, Muzaki, Jenis Dana, Rekening Tujuan, Nominal) → klik **Catat Penghimpunan** (`CALL sp_catat_penghimpunan`).
2. **Tahap 2 — Tim Survei & Verifikasi (`farhan.verif` / `farhan123`):**
   - Buka menu **Mustahik & Survei (`/mustahik`)** → klik **Daftar Mustahik Baru** (isi NIK 16 digit, Nama Lengkap, Golongan Asnaf, Kecamatan).
   - Klik tombol **Survei** pada baris mustahik berstatus `BELUM_VERIFIKASI` → isi skor kelayakan dan pilih keputusan **`LAYAK`** (`CALL sp_verifikasi_mustahik`).
3. **Tahap 3 — Pengajuan Draft SK Penyaluran (`/penyaluran`):**
   - Dapat dilakukan oleh `petugas_penghimpunan` atau `verifikator` (tidak boleh disetujui oleh akun pengaju yang sama).
   - Klik **Buat Draft SK**, lalu klik **Isi Penerima** pada baris SK berstatus `DRAFT` untuk memilih mustahik `LAYAK` dan mengisi nominal bantuan.
4. **Tahap 4 — Manajer Penyaluran (`hendra.manajer` / `hendra123`):**
   - Buka menu **Otorisasi & Pencairan (`/penyaluran/otorisasi`)**.
   - Klik **Setujui SK** (`CALL sp_setujui_penyaluran`) pada SK berstatus `DRAFT`, lalu klik **Cairkan Dana** (`CALL sp_cairkan_penyaluran`) pada SK berstatus `DISETUJUI`.
   - Setelah dicairkan, saldo kantong dana di Dashboard otomatis terpotong dan penyaluran langsung tampil di **Portal Transparansi Publik (`/`)** dengan nama & NIK mustahik tersamar otomatis.

> **Tips:** Di halaman utama **`/dashboard`**, kartu **Sesi Operasional Aktif** juga menyediakan tombol **Aksi Cepat Peran Anda** untuk langsung melompat ke halaman tambah data sesuai peran akun yang sedang login.

---

## Panduan Alur Tambah Data (Sesuai Peran)

Untuk menguji atau mengoperasikan sistem secara manual melalui antarmuka Dashboard (`/login` → `/dashboard`), ikuti urutan peran berikut:

1. **Tahap 1 — Petugas Penghimpunan (`rizky.himpun` / `rizky123`):**
   - Buka menu **Data Muzaki (`/muzaki`)** → klik **Tambah Muzaki** untuk mendaftarkan donatur/wajib zakat baru.
   - Buka menu **Catat Penghimpunan (`/penghimpunan`)** → isi formulir setoran masuk (Nomor Kuitansi, Muzaki, Jenis Dana, Rekening Tujuan, Nominal) → klik **Catat Penghimpunan** (`CALL sp_catat_penghimpunan`).
2. **Tahap 2 — Tim Survei & Verifikasi (`farhan.verif` / `farhan123`):**
   - Buka menu **Mustahik & Survei (`/mustahik`)** → klik **Daftar Mustahik Baru** (isi NIK 16 digit, Nama Lengkap, Golongan Asnaf, Kecamatan).
   - Klik tombol **Survei** pada baris mustahik berstatus `BELUM_VERIFIKASI` → isi skor kelayakan dan pilih keputusan **`LAYAK`** (`CALL sp_verifikasi_mustahik`).
3. **Tahap 3 — Pengajuan Draft SK Penyaluran (`/penyaluran`):**
   - Dapat dilakukan oleh `petugas_penghimpunan` atau `verifikator` (tidak boleh disetujui oleh akun pengaju yang sama).
   - Klik **Buat Draft SK**, lalu klik **Isi Penerima** pada baris SK berstatus `DRAFT` untuk memilih mustahik `LAYAK` dan mengisi nominal bantuan.
4. **Tahap 4 — Manajer Penyaluran (`hendra.manajer` / `hendra123`):**
   - Buka menu **Otorisasi & Pencairan (`/penyaluran/otorisasi`)**.
   - Klik **Setujui SK** (`CALL sp_setujui_penyaluran`) pada SK berstatus `DRAFT`, lalu klik **Cairkan Dana** (`CALL sp_cairkan_penyaluran`) pada SK berstatus `DISETUJUI`.
   - Setelah dicairkan, saldo kantong dana di Dashboard otomatis terpotong dan penyaluran langsung tampil di **Portal Transparansi Publik (`/`)** dengan nama & NIK mustahik tersamar otomatis.

> **Tips:** Di halaman utama **`/dashboard`**, kartu **Sesi Operasional Aktif** juga menyediakan tombol **Aksi Cepat Peran Anda** untuk langsung melompat ke halaman tambah data sesuai peran akun yang sedang login.

---

## Verifikasi & Pengujian

```bash
# Pemeriksaan tipe TypeScript & build aset Vite
npx tsc --noEmit
npm run build

# Jalankan seluruh test fitur PHPUnit
php artisan test
```
