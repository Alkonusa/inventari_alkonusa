Buatkan aplikasi web sederhana "Sistem Inventaris Laptop PT. Alkonusa Teknik Interkon (ATI)" menggunakan Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Prisma ORM, dan SQLite (mudah diganti ke PostgreSQL nanti).

### Fitur Utama:

1. **Dashboard Ringkasan**:
   - Menampilkan kartu statistik jumlah laptop berdasarkan status: Total Laptop, Aktif, Stock, Rusak, Proses Penarikan, Hilang Di Proyek, dan Dibawa Yang Bersangkutan.
   - Tabel ringkas distribusi laptop per Proyek.

2. **Master Data Laptop (CRUD)**:
   - Tabel dengan fitur pencarian (berdasarkan Kode SBY, Kode JKT, Merek/Item, Nama Pemegang, atau Proyek), filter berdasarkan Status & Proyek, serta pagination.
   - Form Tambah & Edit Laptop dengan field:
     - `kodeSby` (Master Kode SBY)
     - `kodeJkt` (Master Kode JKT)
     - `item` (Merek/Tipe laptop)
     - `processor`, `ram`, `ssd`, `hdd`, `vga`, `lcd`
     - `status` (enum: AKTIF, STOCK, RUSAK, PROSES_PENARIKAN, HILANG_DI_PROYEK, DIBAWA_YBS)
     - `currentHolder` (Pemegang saat ini)
     - `jabatan` (Jabatan pemegang)
     - `proyek` (Lokasi/Nama Proyek)
     - `notes` (Catatan kondisi/keterangan)

3. **Riwayat Pemegang (History Handover)**:
   - Halaman detail untuk setiap laptop yang menampilkan spesifikasi lengkap dan timeline riwayat pemegang (pengganti kolom PI 1 - PI 5 di Excel).
   - Fitur "Serah Terima / Update Pemegang" yang otomatis menyimpan pemegang sebelumnya ke tabel `HandoverHistory` dan memperbarui `currentHolder`, `jabatan`, `proyek`, dan `status` di tabel `Laptop`.

4. **Import & Export Excel (Sederhana)**:
   - Tombol Export ke `.xlsx` (menggunakan library `xlsx`) dengan format laporan ringkas (NO, NAMA, PROYEK, SPESIFIKASI & KODE).
   - Script `prisma/seed.ts` dengan beberapa data dummy laptop yang mirip format ATI.

### Aturan Desain & Teknis:

- Gunakan desain bersih, minimalis, dan responsif (sidebar atau top navbar sederhana).
- Gunakan Server Actions atau API Routes Next.js untuk operasi CRUD.
- Buat skema database `prisma/schema.prisma` terlebih dahulu, lalu jalankan migrasi, buat UI, dan pastikan tidak ada error TypeScript.
