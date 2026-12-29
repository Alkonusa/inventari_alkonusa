#!/bin/sh
set -e

# Migrate jalan sebagai root, sedangkan app sebagai nextjs (uid 1001).
# Kembalikan kepemilikan volume agar app bisa menulis SQLite
# (tanpa ini: "attempt to write a readonly database" saat login/CRUD).
if [ "$(id -u)" = "0" ]; then
  chown -R 1001 /app/data 2>/dev/null || true
fi

# Override perintah (mis. impor Excel) dijalankan langsung tanpa migrasi ulang:
#   docker compose run --rm migrate node prisma/import-excel.mjs
if [ "$#" -gt 0 ]; then
  exec "$@"
fi

npx prisma migrate deploy
node prisma/seed.mjs
# Impor Excel lengkap (344 baris, PI 1..5) bila file tersedia di image/mount.
if [ -f prisma/import-excel.mjs ]; then
  node prisma/import-excel.mjs || echo "Lewati impor Excel (file tidak ditemukan / gagal)."
fi

# File journal/WAL yang mungkin tertinggal dari proses root di atas.
if [ "$(id -u)" = "0" ]; then
  chown -R 1001 /app/data 2>/dev/null || true
fi
