#!/bin/sh
set -e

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
