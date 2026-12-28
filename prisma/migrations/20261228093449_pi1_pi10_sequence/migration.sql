-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Laptop" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "sequenceNo" INTEGER,
    "kodeSby" TEXT,
    "kodeJkt" TEXT,
    "item" TEXT NOT NULL,
    "processor" TEXT,
    "ram" TEXT,
    "ssd" TEXT,
    "hdd" TEXT,
    "vga" TEXT,
    "lcd" TEXT,
    "pi1" TEXT,
    "pi2" TEXT,
    "pi3" TEXT,
    "pi4" TEXT,
    "pi5" TEXT,
    "pi6" TEXT,
    "pi7" TEXT,
    "pi8" TEXT,
    "pi9" TEXT,
    "pi10" TEXT,
    "status" TEXT NOT NULL DEFAULT 'AKTIF',
    "currentHolder" TEXT,
    "jabatan" TEXT,
    "proyek" TEXT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Laptop" ("createdAt", "currentHolder", "hdd", "id", "item", "jabatan", "kodeJkt", "kodeSby", "lcd", "notes", "processor", "proyek", "ram", "ssd", "status", "updatedAt", "vga") SELECT "createdAt", "currentHolder", "hdd", "id", "item", "jabatan", "kodeJkt", "kodeSby", "lcd", "notes", "processor", "proyek", "ram", "ssd", "status", "updatedAt", "vga" FROM "Laptop";
DROP TABLE "Laptop";
ALTER TABLE "new_Laptop" RENAME TO "Laptop";
CREATE UNIQUE INDEX "Laptop_sequenceNo_key" ON "Laptop"("sequenceNo");
CREATE INDEX "Laptop_status_idx" ON "Laptop"("status");
CREATE INDEX "Laptop_proyek_idx" ON "Laptop"("proyek");
CREATE UNIQUE INDEX "Laptop_kodeSby_key" ON "Laptop"("kodeSby");
CREATE UNIQUE INDEX "Laptop_kodeJkt_key" ON "Laptop"("kodeJkt");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
