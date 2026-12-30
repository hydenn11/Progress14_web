# Frontend AYOKERJA!

Bagian antarmuka web aplikasi portal lowongan kerja **AYOKERJA!** menggunakan React 19, Vite 8, React Router DOM v7, dan Tailwind CSS v3.

Seluruh data lowongan, perusahaan, autentikasi pengguna, pengajuan lamaran, serta ekstraksi teks lowongan AI terhubung ke REST API backend NestJS melalui variabel `VITE_API_URL`.

## Halaman Aplikasi

- `/` : Beranda pencarian cepat dan daftar lowongan unggulan yang masih aktif.
- `/jobs` : Katalog lowongan kerja, filter pencarian/lokasi/tipe kerja, tab lowongan tersimpan, dan riwayat lamaran.
- `/companies` : Daftar profil perusahaan terdaftar beserta jumlah lowongannya.
- `/login-pelamar` : Halaman masuk dan pendaftaran akun pelamar kerja.
- `/login-perusahaan` : Halaman masuk dan pendaftaran akun HR / perusahaan.
- `/profile` : Pengaturan data diri, ringkasan profil, dan CV pelamar.
- `/company-dashboard` : Dashboard perusahaan untuk pasang lowongan baru (termasuk fitur *AI Auto-Fill*), kelola status lowongan, dan papan Kanban pelamar masuk.

## Menjalankan di Lokal

1. Salin konfigurasi environment:
   ```bash
   cp .env.example .env
   ```
   Pastikan `VITE_API_URL` mengarah ke alamat backend (default `http://localhost:3000`).

2. Install dependensi dan jalankan dev server:
   ```bash
   npm install
   npm run dev
   ```

3. Pengujian unit & build production:
   ```bash
   npm run lint
   npm test
   npm run build
   ```
