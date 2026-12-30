# PANDUAN IMPLEMENTASI TEKNIS CI/CD
## Sistem Informasi Pengelolaan Data Laundry ke Shared Hosting cPanel Tanpa Akses SSH

Panduan ini mengadaptasi prinsip arsitektur **Continuous Integration & Continuous Deployment (CI/CD)** berstandar industri (berdasarkan modul teknis deployment cPanel) yang disesuaikan khusus untuk aplikasi **Node.js, Express, EJS, dan MySQL**.

---

## 📑 Daftar Isi
1. [Arsitektur & Konsep Alur CI/CD](#1-arsitektur--konsep-alur-cicd)
2. [Pemeriksaan Prasyarat Hosting](#2-pemeriksaan-prasyarat-hosting)
3. [Persiapan Repository GitHub](#3-persiapan-repository-github)
4. [Konfigurasi Continuous Integration (GitHub Actions)](#4-konfigurasi-continuous-integration-github-actions)
5. [Struktur Direktori Aman di cPanel](#5-struktur-direktori-aman-di-cpanel)
6. [Konfigurasi di cPanel](#6-konfigurasi-di-cpanel)
7. [Menyusun File Deployment Task (.cpanel.yml)](#7-menyusun-file-deployment-task-cpanelyml)
8. [Prosedur Deployment Pertama & Rutin](#8-prosedur-deployment-pertama--rutin)
9. [Prosedur Rollback & Penanganan Insiden](#9-prosedur-rollback--penanganan-insiden)
10. [Troubleshooting](#10-troubleshooting)

---

## 1. Arsitektur & Konsep Alur CI/CD

Arsitektur ini memisahkan secara ketat antara **Validasi Kode (CI)** pada server GitHub dan **Penerapan Aplikasi (CD)** pada shared hosting cPanel:

```
[ Developer ]
      │ (git commit & push)
      ▼
[ GitHub Repository (branch main) ]
      │
      ├──▶ [ GitHub Actions CI Runner (Ubuntu) ]
      │         ├── Setup Node.js (Node 20 & 22)
      │         ├── npm ci
      │         ├── Pemeriksaan Sintaks JS (Smoke Test)
      │         ├── Validasi Kompilasi Seluruh Template EJS
      │         └── Status Pemeriksaan (Hijau / Merah)
      │
      ▼ (Jika CI Berhasil)
[ cPanel Git Version Control ]
      │
      ├── 1. Operator klik "Update from Remote"
      └── 2. Operator klik "Deploy HEAD Commit"
                │
                ▼ (.cpanel.yml dieksekusi)
          ├── Symlink .env produksi dari direktori nonpublik
          ├── npm install --omit=dev (hanya paket produksi)
          ├── Buat folder runtime (tmp, logs, images)
          └── touch tmp/restart.txt (Phusion Passenger auto-reload)
                │
                ▼
      [ Production Live Application ]
```

### ⚠️ Batasan Teknis (Shared Hosting Tanpa SSH):
- Tidak ada koneksi remote SSH dari GitHub Actions ke cPanel.
- Deployment bersifat **semi-otomatis terkontrol**: Setelah CI di GitHub Actions berhasil (*hijau*), operator memicu deployment melalui antarmuka cPanel (*Update from Remote* lalu *Deploy HEAD Commit*).

---

## 2. Pemeriksaan Prasyarat Hosting

Pastikan paket hosting cPanel Anda memiliki fitur-fitur berikut:
1. **Setup Node.js App** (Didukung oleh CloudLinux / Phusion Passenger).
2. **Git Version Control** (Mendukung clone repository dan eksekusi `.cpanel.yml`).
3. **MySQL Database Wizard** dan **phpMyAdmin**.
4. Catat informasi penting hosting Anda:
   - **Username cPanel** (misal: `u1234567`).
   - **Home directory** (biasanya: `/home/USERNAME`).
   - **Versi Node.js yang tersedia** (disarankan Node.js 18, 20, atau 22).

---

## 3. Persiapan Repository GitHub

### A. Konfigurasi `.gitignore`
Pastikan file `.gitignore` tidak mengunggah file credential atau dependensi:
```gitignore
node_modules/
.env
*.log
npm-debug.log*
```

### B. Hubungkan Project Lokal ke GitHub
Jalankan perintah berikut di terminal komputer Anda:
```bash
git init
git add .
git commit -m "feat: setup initial laundry app with CI/CD configuration"
git branch -M main
git remote add origin https://github.com/USERNAME_GITHUB/sistem-informasi-laundry.git
git push -u origin main
```

---

## 4. Konfigurasi Continuous Integration (GitHub Actions)

File workflow CI telah disiapkan pada:
👉 [`.github/workflows/node-ci.yml`](.github/workflows/node-ci.yml)

### Tahapan yang Diuji oleh CI:
1. **Matrix Testing**: Menguji kompatibilitas pada Node.js `20.x` dan `22.x`.
2. **Automated Smoke Test (`scripts/smoke-test.js`)**: Memeriksa sintaks seluruh file controller, route, middleware, dan modul config menggunakan `node --check`.
3. **EJS View Validator (`scripts/verify-views.js`)**: Memastikan 22 template EJS bebas dari kesalahan tag HTML/EJS yang rusak.
4. **Application Test (`npm test`)**.

Jika ada kesalahan kode pada commit yang Anda push, GitHub Actions akan langsung menggagalkan build (*status merah*) sehingga kode cacat **tidak akan pernah diterapkan** ke server cPanel.

---

## 5. Struktur Direktori Aman di cPanel

**Prinsip Keamanan Utama:** Seluruh source code dan file `.env` produksi **TIDAK BOLEH** diletakkan langsung di dalam folder publik `public_html`.

Struktur folder yang direkomendasikan di server cPanel:
```text
/home/USERNAME/
├── repositories/
│   └── laundry-app/                <-- Hasil clone cPanel Git Version Control
│       ├── .cpanel.yml
│       ├── app.js
│       ├── controllers/
│       ├── views/
│       ├── tmp/
│       │   └── restart.txt         <-- Trigger reload Phusion Passenger
│       └── ...
├── application-data/
│   └── laundry-app/
│       └── .env                    <-- File .env produksi (aman, tidak tertimpa Git)
└── public_html/                    <-- Document root web server
```

---

## 6. Konfigurasi di cPanel

### Tahap 1: Buat Database MySQL di cPanel
1. Masuk ke cPanel -> Buka menu **MySQL Database Wizard**.
2. Buat database baru (misal: `USERNAME_db_laundry`).
3. Buat user database baru (misal: `USERNAME_laundryuser`) dan buat password yang kuat.
4. Berikan hak akses **ALL PRIVILEGES**.
5. Buka menu **phpMyAdmin** -> Pilih database `USERNAME_db_laundry` -> Klik tab **Import** -> Pilih file [`db_laundry.sql`](database/db_laundry.sql) dari folder project Anda -> Klik **Go/Kirim**.

### Tahap 2: Siapkan Direktori Aman & File `.env` Produksi
1. Buka menu **File Manager** di cPanel.
2. Di root `/home/USERNAME/`, buat folder baru: `application-data`, lalu di dalamnya buat folder: `laundry-app`.
3. Di dalam folder `/home/USERNAME/application-data/laundry-app/`, buat file baru bernama `.env`.
4. Isi file `.env` dengan kredensial produksi (lihat contoh di [`.env.production.example`](.env.production.example)):
   ```env
   NODE_ENV=production
   PORT=3000
   DB_HOST=localhost
   DB_PORT=3306
   DB_NAME=USERNAME_db_laundry
   DB_USER=USERNAME_laundryuser
   DB_PASSWORD=PasswordDatabaseAnda123!
   SESSION_SECRET=kunci_rahasia_acak_dan_panjang_untuk_session_laundry_2026
   ```

### Tahap 3: Konfigurasi "Setup Node.js App" di cPanel
1. Buka menu **Setup Node.js App** di cPanel.
2. Klik tombol **Create Application**.
3. Isi parameter konfigurasi berikut:
   - **Node.js version**: Pilih versi `20.x` (atau yang paling mendekati).
   - **Application mode**: `Production`.
   - **Application root**: `repositories/laundry-app`.
   - **Application URL**: Pilih domain atau subdomain Anda.
   - **Application startup file**: `app.js`.
4. Klik **Create**.

### Tahap 4: Clone Repository di cPanel Git Version Control
1. Buka menu **Git Version Control** di cPanel.
2. Klik **Create**.
3. Atur parameter:
   - **Clone a Repository**: Aktifkan (*toggle ON*).
   - **Clone URL**: Masukkan URL repository GitHub Anda (misal `https://github.com/USERNAME/sistem-informasi-laundry.git`).
   - **Repository Path**: `repositories/laundry-app`.
   - **Repository Name**: `laundry-app`.
4. Klik **Create**.

---

## 7. Menyusun File Deployment Task (`.cpanel.yml`)

File [`.cpanel.yml`](.cpanel.yml) berada di root repository project Anda:

```yaml
---
deployment:
  tasks:
    # PENTING: Ganti USERNAME dengan username akun cPanel Anda yang sebenarnya
    - export APPROOT=/home/USERNAME/repositories/laundry-app
    - export DATAPATH=/home/USERNAME/application-data/laundry-app

    # 1. Validasi keberadaan file environment produksi
    - test -f $DATAPATH/.env

    # 2. Hubungkan .env ke area aplikasi via symlink
    - /bin/ln -sfn $DATAPATH/.env $APPROOT/.env

    # 3. Instalasi dependensi hanya untuk production
    - cd $APPROOT && npm install --omit=dev --no-audit --no-fund

    # 4. Pastikan direktori runtime tersedia
    - /bin/mkdir -p $APPROOT/tmp
    - /bin/mkdir -p $APPROOT/public/images

    # 5. Beritahu Phusion Passenger untuk me-reload aplikasi secara halus
    - /bin/touch $APPROOT/tmp/restart.txt
```

---

## 8. Prosedur Deployment Pertama & Rutin

### Prosedur Rilis Rutin:
Setiap kali Anda selesai mengembangkan fitur atau memperbaiki bug:

| No | Aktivitas | Dilakukan Di | Hasil / Indikator |
|---|---|---|---|
| 1 | `git commit` dan `git push origin main` | Komputer Lokal | Commit terunggah ke GitHub |
| 2 | Verifikasi Workflow CI | GitHub (Tab Actions) | Status **Hijau (Passed)** |
| 3 | Masuk ke menu **Git Version Control** -> Klik **Manage** -> Klik **Update from Remote** | cPanel UI | Source code di server ter-update |
| 4 | Klik tab **Deploy HEAD Commit** | cPanel UI | Task `.cpanel.yml` berjalan otomatis |
| 5 | **Smoke Test** | Browser | Buka website Anda dan periksa fitur |

### Checklist Smoke Test Setelah Deploy:
- [ ] Halaman login dapat diakses melalui `https://domainanda.com/login`.
- [ ] Login admin berhasil dengan akun `admin` / `admin123`.
- [ ] Dashboard menampilkan statistik pelanggan dan transaksi dari MySQL.
- [ ] Form input transaksi baru berfungsi dan total biaya terhitung otomatis.
- [ ] Cetak nota struk laundry tampil normal tanpa error styling.

---

## 9. Prosedur Rollback & Penanganan Insiden

Jika terjadi insiden atau bug kritis setelah deployment:

### 1. Rollback Source Code (Metode Aman `git revert`)
Jangan menghapus riwayat Git dengan `git reset --hard` di server produksi! Gunakan `git revert` di komputer lokal:
```bash
# Lihat riwayat commit terakhir
git log --oneline

# Buat commit pembatalan terhadap commit yang bermasalah
git revert <HASH_COMMIT_YANG_BERMASALAH>

# Kirim commit pembatalan ke GitHub
git push origin main
```
Tunggu GitHub Actions CI selesai (hijau), lalu di cPanel klik **Update from Remote** dan **Deploy HEAD Commit**.

### 2. Rollback Database
Jika ada perubahan skema database yang rusak:
1. Buka **phpMyAdmin** di cPanel.
2. Pilih database `USERNAME_db_laundry`.
3. Drop tabel yang bermasalah.
4. Import kembali file backup SQL stabil yang telah Anda simpan sebelumnya.

---

## 10. Troubleshooting

| Masalah | Penyebab Umum | Solusi / Tindakan |
|---|---|---|
| **Tombol Deploy HEAD Commit tidak ada** | File `.cpanel.yml` belum ada atau salah penamaan | Pastikan file bernama persis `.cpanel.yml` (huruf kecil diawali titik) di root repository. |
| **Aplikasi tidak ter-update setelah deploy** | Phusion Passenger belum me-restart Node.js | Pastikan baris `/bin/touch $APPROOT/tmp/restart.txt` ada pada `.cpanel.yml`, atau klik tombol **Restart** di menu *Setup Node.js App* cPanel. |
| **Error `npm command not found` saat deploy** | Path binary `npm` berbeda di cPanel | Gunakan path lengkap Node cPanel (misal: `/opt/cpanel/ea-nodejs20/bin/npm`). |
| **Error 500 / 503 Service Unavailable** | File `.env` tidak ditemukan atau database salah | Periksa path `$DATAPATH/.env` dan pastikan kredensial database di `.env` sudah sesuai dengan user cPanel. |
| **Database Connection Refused** | Host database bukan `localhost` | Pastikan `DB_HOST=localhost` di `.env` (atau tanyakan host MySQL ke penyedia hosting). |
