-- CreateTable
CREATE TABLE "Laptop" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "kodeSby" TEXT NOT NULL,
    "kodeJkt" TEXT,
    "item" TEXT NOT NULL,
    "processor" TEXT,
    "ram" TEXT,
    "ssd" TEXT,
    "hdd" TEXT,
    "vga" TEXT,
    "lcd" TEXT,
    "status" TEXT NOT NULL DEFAULT 'AKTIF',
    "currentHolder" TEXT,
    "jabatan" TEXT,
    "proyek" TEXT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "HandoverHistory" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "laptopId" INTEGER NOT NULL,
    "holder" TEXT,
    "jabatan" TEXT,
    "proyek" TEXT,
    "status" TEXT,
    "notes" TEXT,
    "legSequence" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "HandoverHistory_laptopId_fkey" FOREIGN KEY ("laptopId") REFERENCES "Laptop" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Laptop_kodeSby_key" ON "Laptop"("kodeSby");

-- CreateIndex
CREATE INDEX "Laptop_status_idx" ON "Laptop"("status");

-- CreateIndex
CREATE INDEX "Laptop_proyek_idx" ON "Laptop"("proyek");

-- CreateIndex
CREATE INDEX "HandoverHistory_laptopId_idx" ON "HandoverHistory"("laptopId");
