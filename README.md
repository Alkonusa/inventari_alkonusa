# Sistem Inventaris Laptop PT. Alkonusa Teknik Interkon (ATI)

Aplikasi web inventaris laptop: Next.js (App Router) + TypeScript + Tailwind CSS + Prisma ORM + SQLite.

## Fitur

- **Dashboard** — kartu statistik per status (Total, Aktif, Stock, Rusak, Proses Penarikan, Hilang Di Proyek, Dibawa YBS) dan distribusi per proyek.
- **Master Data Laptop (CRUD)** — pencarian (kode SBY/JKT, item, pemegang, proyek), filter status & proyek, pagination.
- **Riwayat Pemegang** — halaman detail dengan timeline handover; form serah terima otomatis menyimpan pemegang lama ke `HandoverHistory`.
- **Export Excel** — tombol export ke `.xlsx` format laporan ringkas (NO, NAMA, PROYEK, SPESIFIKASI & KODE).
- **Import Excel** — menu **Import Excel** di aplikasi: unggah `.xlsx` (sheet `MASTER LAPTOP`, maks. 5 MB / 2.000 baris), periksa pratinjau perubahan, lalu konfirmasi. Mode sinkron memperbarui laptop yang cocok (Kode SBY/JKT) dan menambah yang baru; mode “tambah baru saja” melewati yang sudah ada. File asli tidak disimpan (hanya salinan sementara ±15 menit di `IMPORT_TMP_DIR`, default `.import-tmp/`), hasil impor tercatat di log aktivitas. CLI `npm run import:excel` membaca sheet yang sama dari `prisma/data/*.xlsx` dengan logika yang sama.
- **Login berbasis akun database** — akun disimpan di tabel `User` (password di-hash `scrypt`), sesi tersimpan di tabel `Session`. Semua akun aktif memiliki akses penuh yang sama. Akun pertama dibuat dari `ADMIN_USERNAME`/`ADMIN_PASSWORD` saat seed bila tabel `User` masih kosong.
- **Kelola akun** (`/accounts`) — tambah akun dan hapus akun (dengan konfirmasi). Tidak bisa menghapus akun sendiri atau akun terakhir; menghapus akun langsung mematikan semua sesinya.
- **Log aktivitas** (`/activity`) — mencatat login/logout, tambah/ubah/hapus laptop, serah terima, tambah/hapus akun, dan export Excel. Log tetap tersimpan walau akun pelakunya dihapus.

Lupa semua akun? Buat akun darurat: `npx tsx prisma/create-admin.ts <username> <password> ["Nama"]`

## Development lokal

```bash
npm install
cp .env.example .env        # DATABASE_URL="file:./dev.db"
npx prisma migrate dev --name init
npm run db:seed             # data dummy pola ATI
npm run import:excel        # (opsional) impor 255 unit dari Excel nyata
npm run dev                 # http://localhost:3000
```

## Deployment dengan Docker

```bash
docker compose up -d --build
# aplikasi: http://localhost:3000

# impor data nyata dari Excel (sekali saja, setelah migrate jalan):
docker compose run --rm migrate node prisma/import-excel.mjs
```

- Service `migrate` menjalankan `prisma migrate deploy` lalu seed (idempotent).
- Database SQLite tersimpan di volume `inventaris-data` (`/app/data/inventaris.db`), persisten antar-restart.
- Healthcheck: `GET /api/health`.

## Pindah ke PostgreSQL (nanti)

Ubah `provider = "sqlite"` menjadi `"postgresql"` di `prisma/schema.prisma`, sesuaikan `DATABASE_URL`, tambah service `db` Postgres di `docker-compose.yml`. Skema dan kode aplikasi tidak perlu diubah.
