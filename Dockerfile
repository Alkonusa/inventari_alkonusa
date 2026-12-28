# syntax=docker/dockerfile:1

FROM node:22-alpine AS base
WORKDIR /app
RUN apk add --no-cache libc6-compat openssl

# ---- deps ----
FROM base AS deps
COPY package.json package-lock.json ./
# schema dibutuhkan postinstall "prisma generate" saat npm ci
COPY prisma/schema.prisma ./prisma/schema.prisma
RUN npm ci

# ---- builder ----
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Generate Prisma client + standalone output
RUN npx prisma generate
# Bundle script seed & import Excel agar bisa jalan di image migrate tanpa tsx
RUN npx esbuild prisma/seed.ts --bundle --platform=node --format=esm --external:@prisma/client --external:.prisma/client --outfile=prisma/seed.mjs \
 && npx esbuild prisma/import-excel.ts --bundle --platform=node --format=esm --external:@prisma/client --external:.prisma/client --external:xlsx --outfile=prisma/import-excel.mjs \
 && npm run build

# ---- runner (aplikasi produksi) ----
FROM base AS runner
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs \
 && adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder /app/prisma ./prisma

RUN mkdir -p /app/data && chown nextjs:nodejs /app/data

USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]

# ---- migrate (jalankan migrasi + seed, lalu selesai) ----
FROM base AS migrate
ENV NODE_ENV=production
COPY --from=builder /app/package.json /app/package-lock.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/prisma ./prisma
COPY docker/migrate-entrypoint.sh ./migrate-entrypoint.sh
RUN mkdir -p /app/data && chmod +x ./migrate-entrypoint.sh
ENTRYPOINT ["sh", "./migrate-entrypoint.sh"]
