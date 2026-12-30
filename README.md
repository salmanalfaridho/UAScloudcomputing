# Sistem Informasi Pengelolaan Data Laundry Berbasis Web Menggunakan Node.js dan MySQL

Aplikasi web modern dan responsif yang dirancang untuk membantu pemilik usaha laundry dalam mengelola operasional harian: data pelanggan, tarif layanan, pencatatan transaksi masuk, kalkulasi biaya otomatis, pemantauan status pengerjaan, pembayaran kasir, pencetakan nota/invoice, hingga rekapitulasi laporan pendapatan.

Proyek ini dibuat menggunakan arsitektur **MVC (Model-View-Controller)** sederhana, bersih, dan mudah dipahami, sangat cocok untuk **tugas kuliah, proyek mahasiswa, tugas akhir, maupun implementasi usaha riil**.

---

## 🚀 Fitur Utama Aplikasi

1. **Autentikasi & Keamanan Admin**
   - Halaman login admin dengan validasi keamanan.
   - Enkripsi password menggunakan algoritma **bcrypt**.
   - Pengelolaan sesi menggunakan **express-session**.
   - Dilindungi middleware keamanan (halaman admin tertutup tanpa login).
   - Fitur logout aman.

2. **Dashboard Interaktif**
   - Statistik total pelanggan dan total transaksi.
   - Pemantauan real-time: transaksi menunggu, sedang diproses, dan selesai.
   - Total pendapatan lunas yang tercatat di database MySQL.
   - Tabel 5 transaksi cucian terbaru beserta status pengerjaan dan pembayarannya.

3. **Manajemen Data Pelanggan (CRUD & Search)**
   - Menampilkan seluruh data pelanggan.
   - Tambah data pelanggan baru (Nama, Nomor HP/WhatsApp, Alamat).
   - Edit dan update data pelanggan.
   - Hapus data pelanggan dengan modal konfirmasi interaktif (dilengkapi proteksi integritas transaksi).
   - Pencarian cepat pelanggan berdasarkan nama atau nomor telepon.

4. **Manajemen Layanan Laundry (CRUD)**
   - Menampilkan daftar paket layanan laundry (Cuci Kering, Cuci Setrika, Setrika Saja, Cuci Express, dll).
   - Tambah paket layanan baru dengan tarif per kg dan estimasi waktu pengerjaan.
   - Edit dan update tarif layanan.
   - Hapus paket layanan dengan validasi transaksi aktif.

5. **Transaksi Laundry & Otomasi Hitung**
   - Pembuatan transaksi baru dengan nomor nota unik otomatis (`TRX-YYYYMMDD-XXXX`).
   - Pemilihan pelanggan dan layanan laundry.
   - Input berat cucian dalam kilogram (mendukung pecahan desimal, misal: 2.5 kg).
   - **Perhitungan otomatis total harga**: `Total Harga = Berat (kg) × Tarif Layanan / kg`.
   - **Penetapan tanggal estimasi selesai otomatis** berdasarkan hari pengerjaan layanan.
   - Opsi pembayaran langsung di muka atau bayar saat cucian selesai diambil.
   - Filter transaksi berdasarkan status laundry dan status pembayaran.

6. **Pembaruan Status Pengerjaan Laundry**
   - 4 tahapan status cucian:
     - 🟡 **Menunggu** (Cucian baru masuk dan belum diproses)
     - 🔵 **Diproses** (Sedang dalam proses pencucian atau penyetrikaan)
     - 🔷 **Selesai** (Cucian sudah rapi dan siap diambil)
     - 🟢 **Sudah Diambil** (Cucian telah diserahkan kepada pelanggan)
   - Admin dapat memperbarui status langsung dari tabel transaksi maupun dari halaman detail.

7. **Kasir Pembayaran & Struk/Nota**
   - Menampilkan total tagihan cucian.
   - Input nominal uang yang dibayarkan pelanggan (dilengkapi tombol cepat pecahan uang).
   - Perhitungan uang kembalian secara otomatis dan akurat.
   - Update otomatis status transaksi menjadi **Lunas**.
   - Penyimpanan riwayat pembayaran ke tabel `pembayaran`.
   - **Cetak Nota / Struk Laundry**: Tampilan cetak profesional lengkap dengan rincian biaya dan syarat klaim.

8. **Laporan & Rekapitulasi Keuangan**
   - Filter laporan berdasarkan rentang tanggal (`Dari Tanggal` s.d. `Sampai Tanggal`).
   - Filter laporan berdasarkan status pengerjaan dan status pembayaran.
   - Ringkasan statistik periode: Total Transaksi, Total Berat (kg), dan Total Pendapatan Lunas.
   - **Fitur Cetak Laporan (Browser Print)**: Format cetak resmi berstandar kop surat untuk arsip dan pembukuan.

9. **Pipeline CI/CD (GitHub Actions & cPanel Git Deployment)**
   - Otomasi pengujian sintaks kode JavaScript & validasi kompilasi seluruh template EJS melalui **GitHub Actions**.
   - Otomasi deployment ke Shared Hosting cPanel melalui **cPanel Git Version Control & `.cpanel.yml`** (tanpa butuh akses SSH).
   - Panduan lengkap implementasi step-by-step tersedia di [`PANDUAN_CICD_CPANEL.md`](PANDUAN_CICD_CPANEL.md).

---

## 🛠️ Teknologi yang Digunakan

| Komponen | Teknologi |
|---|---|
| **Runtime Environment** | Node.js (v18+) |
| **Backend Framework** | Express.js |
| **Database** | MySQL / MariaDB (melalui package `mysql2` connection pool) |
| **Template Engine** | EJS (Embedded JavaScript) + `express-ejs-layouts` |
| **Frontend Styling** | Bootstrap 5, Bootstrap Icons, Custom CSS |
| **Autentikasi** | `express-session`, `bcryptjs` / `bcrypt` |
| **Environment Variable** | `dotenv` |

---

## 🔄 Otomasi CI/CD & Deployment cPanel

Project ini telah mengadopsi arsitektur CI/CD modern (adaptasi dari modul cPanel Shared Hosting):
- **Continuous Integration (CI)**: File [`.github/workflows/node-ci.yml`](.github/workflows/node-ci.yml) otomatis menjalankan linting sintaks JS dan validasi kompilasi 22 template EJS pada runner Ubuntu (Node 20 & 22) setiap kali kode di-push ke GitHub.
- **Continuous Deployment (CD)**: File [`.cpanel.yml`](.cpanel.yml) menjalankan task deployment di cPanel (symlink `.env`, `npm install --omit=dev`, dan restart Phusion Passenger via `tmp/restart.txt`) tanpa perlu akses SSH.
- **Panduan Praktik Lengkap**: Baca panduan langkah demi langkah pada [**`PANDUAN_CICD_CPANEL.md`**](PANDUAN_CICD_CPANEL.md).

Uji pipeline validasi secara lokal sebelum push ke GitHub:
```bash
npm test
```

---

## 📋 Persyaratan Sistem

Sebelum menjalankan aplikasi, pastikan komputer Anda telah terinstal:
1. **Node.js** (versi 18 ke atas) & **npm**: [Unduh Node.js](https://nodejs.org/)
2. **Server MySQL**: Bisa menggunakan **XAMPP**, **Laragon**, atau **MySQL Community Server**.

---

## 🗄️ Langkah Instalasi & Menjalankan Aplikasi

### 1. Buka Terminal / CMD di Direktori Project
Pastikan Anda berada di dalam folder project:
```bash
cd "d:\projek\A-TUGAS KULIAH\Sistem Informasi Pengelolaan Data Laundry"
```

### 2. Konfigurasi Environment (`.env`)
File `.env` sudah disediakan pada project. Jika ingin menyesuaikan kredensial MySQL Anda (misal pengguna XAMPP default tanpa password):
```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=db_laundry
DB_PORT=3306

SESSION_SECRET=laundry_secret_key_universitas_2026
```

### 3. Install Dependency Node.js
Jalankan perintah berikut di terminal:
```bash
npm install
```

### 4. Membuat & Mengimpor Database MySQL
Pastikan **MySQL (Apache & MySQL pada XAMPP / Laragon)** dalam status **RUNNING / AKTIF**.

Anda dapat mengimpor database dengan **salah satu dari 2 cara mudah** berikut:

#### Cara A: Otomatis via Terminal (Rekomendasi)
Cukup jalankan script inisialisasi yang sudah disediakan:
```bash
npm run init-db
```
Script akan otomatis membuat database `db_laundry`, seluruh tabel relasi, akun admin awal, serta contoh data awal layanan dan transaksi.

#### Cara B: Manual via phpMyAdmin
1. Buka browser dan buka `http://localhost/phpmyadmin`.
2. Klik tab **Import** (atau buat database baru bernama `db_laundry`).
3. Pilih file `database/db_laundry.sql`.
4. Klik tombol **Import / Go**.

---

### 5. Menjalankan Aplikasi

Untuk mode standar produksi:
```bash
npm start
```

Atau untuk mode pengembangan (*auto reload* dengan nodemon):
```bash
npm run dev
```

Jika berhasil, Anda akan melihat pesan di terminal:
```
====================================================
🚀 Aplikasi Laundry berjalan di http://localhost:3000
👤 Login Admin: http://localhost:3000/login
====================================================
✅ [Database] Berhasil terhubung ke MySQL: "db_laundry"
```

---

## 🔑 Akun Login Admin Bawaan

Buka browser dan akses alamat: **[http://localhost:3000](http://localhost:3000)** atau **[http://localhost:3000/login](http://localhost:3000/login)**

Gunakan kredensial berikut:
- **Username**: `admin`
- **Password**: `admin123`

---

## 📁 Struktur Folder Project

```
Sistem Informasi Pengelolaan Data Laundry/
├── .github/
│   └── workflows/
│       └── node-ci.yml           # Pipeline CI GitHub Actions (Node 20 & 22)
├── .cpanel.yml                   # Task otomatisasi deployment cPanel
├── .env.production.example       # Template environment khusus server produksi cPanel
├── PANDUAN_CICD_CPANEL.md        # Panduan teknis lengkap CI/CD cPanel tanpa SSH
├── scripts/
│   ├── smoke-test.js             # Automated smoke test & syntax linter JS
│   └── verify-views.js           # Validator kompilasi seluruh template EJS
├── config/
│   └── database.js               # Konfigurasi mysql2 connection pool
├── controllers/
│   ├── authController.js         # Logika login & logout admin
│   ├── dashboardController.js    # Logika ringkasan statistik dashboard
│   ├── pelangganController.js    # Logika CRUD & pencarian data pelanggan
│   ├── layananController.js      # Logika CRUD paket layanan & tarif
│   ├── transaksiController.js    # Logika input transaksi, kalkulasi & status
│   ├── pembayaranController.js   # Logika kasir, hitung kembalian & pelunasan
│   └── laporanController.js      # Logika filter riwayat & cetak laporan
├── middleware/
│   └── authMiddleware.js         # Proteksi route session login admin
├── routes/
│   ├── authRoutes.js             # Rute login & logout
│   ├── dashboardRoutes.js        # Rute dashboard
│   ├── pelangganRoutes.js        # Rute data pelanggan
│   ├── layananRoutes.js          # Rute data layanan
│   ├── transaksiRoutes.js        # Rute transaksi & invoice
│   ├── pembayaranRoutes.js       # Rute pembayaran kasir
│   └── laporanRoutes.js          # Rute laporan & print
├── views/
│   ├── layouts/
│   │   ├── main.ejs              # Layout induk (header, navbar, footer)
│   │   ├── navbar.ejs            # Top navbar
│   │   ├── sidebar.ejs           # Sidebar navigasi
│   │   ├── deleteModal.ejs       # Modal konfirmasi hapus interaktif
│   │   ├── 404.ejs               # Halaman error 404
│   │   └── 500.ejs               # Halaman error 500
│   ├── auth/
│   │   └── login.ejs             # Halaman login admin
│   ├── dashboard/
│   │   └── index.ejs             # Tampilan dashboard statistik
│   ├── pelanggan/
│   │   ├── index.ejs             # Daftar & pencarian pelanggan
│   │   ├── tambah.ejs            # Form tambah pelanggan
│   │   └── edit.ejs              # Form edit pelanggan
│   ├── layanan/
│   │   ├── index.ejs             # Daftar paket layanan
│   │   ├── tambah.ejs            # Form tambah layanan
│   │   └── edit.ejs              # Form edit layanan
│   ├── transaksi/
│   │   ├── index.ejs             # Daftar seluruh transaksi cucian
│   │   ├── tambah.ejs            # Form transaksi baru (kalkulasi otomatis)
│   │   ├── detail.ejs            # Detail pesanan & ganti status
│   │   └── invoice.ejs           # Nota / Struk cetak pelanggan
│   ├── pembayaran/
│   │   ├── index.ejs             # Monitoring status bayar kasir
│   │   └── bayar.ejs             # Form pembayaran uang tunai kasir
│   └── laporan/
│       ├── index.ejs             # Filter laporan & rekapitulasi
│       └── cetak.ejs             # Halaman cetak laporan resmi
├── public/
│   ├── css/
│   │   └── style.css             # Kustomisasi UI, warna tema & gaya cetak
│   ├── js/
│   │   └── main.js               # Interaktivitas sidebar & dialog konfirmasi
│   └── images/
├── database/
│   ├── db_laundry.sql            # Struktur tabel, relasi foreign key & seed data
│   └── init.js                   # Skrip auto-inisialisasi database
├── .env                          # Pengaturan environment aktif
├── .env.example                  # Template contoh konfigurasi environment
├── .gitignore                    # Berkas yang diabaikan git
├── app.js                        # File utama server Express
├── package.json                  # Konfigurasi dependensi project
└── README.md                     # Dokumentasi panduan lengkap
```

---

## 🗃️ Skema Relasi Database MySQL (`db_laundry`)

```mermaid
erDiagram
    users {
        int id PK
        varchar username UK
        varchar password
        varchar nama
    }
    pelanggan {
        int id PK
        varchar nama
        varchar no_hp
        text alamat
        timestamp created_at
    }
    layanan {
        int id PK
        varchar nama_layanan
        decimal harga_per_kg
        int estimasi_hari
    }
    transaksi {
        int id PK
        varchar kode_transaksi UK
        int pelanggan_id FK
        int layanan_id FK
        decimal berat
        decimal total_harga
        date tanggal_masuk
        date tanggal_estimasi
        enum status_laundry
        enum status_pembayaran
        timestamp created_at
    }
    pembayaran {
        int id PK
        int transaksi_id FK
        decimal total_bayar
        decimal kembalian
        datetime tanggal_bayar
    }

    pelanggan ||--o{ transaksi : "memiliki riwayat"
    layanan ||--o{ transaksi : "digunakan pada"
    transaksi ||--o| pembayaran : "dilunasi dengan"
```

---

## 💡 Alur Kerja Singkat Penggunaan

1. **Login**: Buka `http://localhost:3000` lalu masukkan username `admin` dan password `admin123`.
2. **Tambah Pelanggan & Layanan**: Masuk ke menu **Data Pelanggan** dan **Data Layanan** untuk mendaftarkan pelanggan serta melihat daftar paket cuci.
3. **Catat Transaksi**: Masuk ke menu **Transaksi Laundry** -> klik **+ Buat Transaksi**. Pilih pelanggan, pilih layanan, dan masukkan berat cucian (kg). Total harga dan tanggal estimasi selesai akan dihitung otomatis oleh sistem.
4. **Update Status**: Seiring proses pencucian baju, ubah status dari **Menunggu** ➔ **Diproses** ➔ **Selesai** ➔ **Sudah Diambil**.
5. **Kasir Pembayaran**: Buka menu **Pembayaran**, pilih transaksi yang belum lunas, masukkan jumlah uang tunai yang diterima, sistem akan langsung menampilkan uang kembalian.
6. **Cetak Nota & Laporan**: Cetak struk cucian untuk pelanggan melalui tombol **Cetak Nota**, atau buka menu **Laporan** untuk melihat rekapitulasi pendapatan bulanan dan mencetaknya.

---

Semoga aplikasi ini bermanfaat untuk tugas kuliah dan pengembangan sistem informasi Anda!

