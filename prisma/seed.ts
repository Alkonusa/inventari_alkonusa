import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();

type SeedLaptop = {
  kodeSby: string;
  kodeJkt?: string;
  item: string;
  processor?: string;
  ram?: string;
  ssd?: string;
  hdd?: string;
  vga?: string;
  lcd?: string;
  status: string;
  currentHolder?: string;
  jabatan?: string;
  proyek?: string;
  notes?: string;
  history?: { holder?: string; jabatan?: string; proyek?: string; status?: string; notes?: string; legSequence: number }[];
};

// Data dummy dengan pola data ATI nyata (kode, spek, pemegang, proyek, status).
// Idempotent: upsert berdasarkan kodeSby, history hanya dibuat bila belum ada.
const DATA: SeedLaptop[] = [
  {
    kodeSby: "001/INV/LPT", item: "Laptop HP 1000", processor: "Intel Core i3-3110", ram: "2gb+2gb", hdd: "500gb",
    status: "RUSAK", notes: "RUSAK (akan dikirim ke kantor SBY)",
    history: [
      { holder: "Adi Sanjaya", legSequence: 1 },
      { holder: "Rizal Isnaini", legSequence: 2 },
      { holder: "Yogananda K3", legSequence: 3 },
    ],
  },
  {
    kodeSby: "002/INV/LPT", item: "Laptop HP", processor: "Dual Core", ram: "2gb", ssd: "SSD 120GB", hdd: "500gb",
    status: "AKTIF", currentHolder: "Dhanny Christiawan S", jabatan: "LOG", proyek: "GCK",
    history: [
      { holder: "Agus Sudarmanto", legSequence: 1 },
      { holder: "P. Dwi", legSequence: 2 },
    ],
  },
  {
    kodeSby: "003/INV/LPT", kodeJkt: "IT/LPT-JKT/073", item: "Laptop", processor: "Intel Celeron", ram: "2gb", hdd: "500gb", lcd: "16\"",
    status: "RUSAK", currentHolder: "RONGSOK BU DEVINA", notes: "(RUSAK)",
    history: [
      { holder: "Bekas Laptop Aljihat (A'al)", legSequence: 1 },
      { holder: "M Alif Hidayatullah QC", legSequence: 2 },
      { holder: "HERU", legSequence: 3 },
      { holder: "Rusak OFFICE", legSequence: 4 },
    ],
  },
  {
    kodeSby: "004/INV/LPT", item: "Laptop Dell Inspiron 14 3000", processor: "Intel Core i3-4005U", ram: "4gb+8gb",
    ssd: "SSD 120GB", hdd: "500gb (external)", lcd: "14\"",
    status: "AKTIF", currentHolder: "Andika Fani", proyek: "MAYORA",
    history: [{ holder: "Andika Fani", legSequence: 1 }],
  },
  {
    kodeSby: "005/INV/LPT", item: "Laptop Dell", processor: "Intel Core i3", ram: "4gb", hdd: "500gb",
    status: "HILANG_DI_PROYEK", notes: "Hilang di Kereta (BA)",
    history: [
      { holder: "Laptop Merk HP hilang, dikasih Dell bekas DRAFer", legSequence: 1 },
      { holder: "Aris Biantoro (Resign, laptop hilang di kereta)", legSequence: 2 },
    ],
  },
  {
    kodeSby: "006/INV/LPT", kodeJkt: "IT/LPT-JKT/004", item: "Laptop Lenovo", processor: "Intel Core i3", ram: "4gb+4gb", hdd: "1 TB",
    status: "RUSAK", notes: "RUSAK JKT / (RUSAK)",
    history: [
      { holder: "Anggy Adi Daya", legSequence: 1 },
      { holder: "Mizan", legSequence: 2 },
      { holder: "Sokheh", legSequence: 3 },
    ],
  },
  {
    kodeSby: "007/INV/LPT", item: "Laptop HP 14-CM0077AU", processor: "AMD Ryzen 5-2500U", ram: "4gb+4gb", ssd: "SSD120", hdd: "1 TB", lcd: "14\"",
    status: "AKTIF", currentHolder: "Fibri Nur Laili", proyek: "AYANA",
    history: [
      { holder: "Didik Wardoyo, Supriyono", legSequence: 1 },
      { holder: "Nengah Agus", legSequence: 2 },
      { holder: "I Kadek Dhananjaya DP (QC)", legSequence: 3 },
    ],
  },
  {
    kodeSby: "008/INV/LPT", kodeJkt: "IT/LPT-JKT/028", item: "Laptop HP 14 BW0XX", processor: "Intel Core i3", ram: "2gb", hdd: "500gb",
    status: "RUSAK", notes: "RUSAK (Kirim SBY)",
    history: [
      { holder: "Bekas P. Hadi", legSequence: 1 },
      { holder: "Dwi Siswanto", legSequence: 2 },
      { holder: "Tony Hans", legSequence: 3 },
      { holder: "Cahya", legSequence: 4 },
    ],
  },
  {
    kodeSby: "009/INV/LPT", item: "Laptop Lenovo", processor: "Intel N2840", ram: "2gb", hdd: "500gb",
    status: "HILANG_DI_PROYEK", notes: "Hilang Jejak / Hilang Di Proyek",
    history: [{ holder: "Erhan Watofa", legSequence: 1 }],
  },
  {
    kodeSby: "010/INV/LPT", item: "Laptop Acer 4739", processor: "Intel Core i3 M380", ram: "2gb+2gb", ssd: "SSD 120 Vgen", hdd: "500gb",
    status: "STOCK", currentHolder: "Stevanus Apri N (Gudang)", notes: "STOCK",
    history: [
      { holder: "Efendy (DRAFer), Wildan Audit, Zahroh (DRAFer) Resign Laptop Di Bu Mala", legSequence: 1 },
    ],
  },
  {
    kodeSby: "014/INV/LPT", item: "Laptop Lenovo IP330", processor: "AMD A4", ram: "4gb", ssd: "SSD120", hdd: "500gb",
    status: "AKTIF", currentHolder: "Riza Rizalal Faiz (Fazal) (SPV)", jabatan: "SPV", proyek: "DR. OEN",
    history: [{ holder: "Riza Rizalal Faiz (Fazal) (SPV)", legSequence: 1 }],
  },
  {
    kodeSby: "015/INV/LPT", item: "Laptop Compaq 520", processor: "Intel Core 2 Duo", ram: "2gb", hdd: "320gb",
    status: "RUSAK", notes: "RUSAK, MATOT SJ Rosok SBY",
    history: [
      { holder: "Bekas P. Nino & P. Anggy K3 Bentoel", legSequence: 1 },
      { holder: "Firmansyah Anjar P", legSequence: 2 },
      { holder: "Dibawah P. Helmy", legSequence: 3 },
    ],
  },
  {
    kodeSby: "017/INV/LPT", item: "Laptop ASUS A407U", processor: "Intel Core i3-7020U", ram: "8GB", ssd: "SSD 512 GB",
    status: "AKTIF", currentHolder: "M. Syamsul Khairuhman (OJT Logistik)", jabatan: "LOG", proyek: "SUDAMALA",
    history: [
      { holder: "Halim (DRAFer), Efendi Septiadi (DRAFer), Bu Azza Trainer, M Ulin Nuha (DRAFer)", legSequence: 1 },
      { holder: "Rizky Bayu Ramadhan (QC)", legSequence: 2 },
    ],
  },
  {
    kodeSby: "021/INV/LPT", item: "Laptop Lenovo G40-80", processor: "Intel Core i3 6006U", ram: "4gb", ssd: "SSD", hdd: "500gb",
    status: "AKTIF", currentHolder: "Nanay Maghfiroh ADM", jabatan: "ADM", proyek: "AZUR",
    history: [
      { holder: "Bekas P. Agung", legSequence: 1 },
      { holder: "Nurul Eko Setiawan", legSequence: 2 },
    ],
  },
  {
    kodeSby: "025/INV/LPT", item: "Laptop Lenovo B950", processor: "Intel Pentium", ram: "2gb", hdd: "500gb",
    status: "DIBAWA_YBS", notes: "(Dibawah Yang Bersangkutan)",
    history: [
      { holder: "M. Mudhofar (Resign kebijakan laptop dibawah)", legSequence: 1 },
    ],
  },
  {
    kodeSby: "252/INV/LPT/10/26 sec", item: "Laptop Dell Latitude 3420", processor: "Intel Core i5-1145G7", ram: "8GB", ssd: "NVME 256 GB", lcd: "14\"",
    status: "AKTIF", currentHolder: "Bambang Sunaryo (PM)", jabatan: "PM", proyek: "BALI MANDIRA",
    history: [{ holder: "Bambang Sunaryo (PM)", legSequence: 1 }],
  },
];

async function main() {
  // Akun awal (bootstrap) hanya bila tabel User masih kosong. Kredensial dari
  // env ADMIN_USERNAME/ADMIN_PASSWORD; sesudahnya login memakai tabel User.
  const userCount = await prisma.user.count();
  if (userCount === 0) {
    const username = (process.env.ADMIN_USERNAME || "admin").trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD || "adminalkonusa123";
    await prisma.user.create({
      data: { username, name: "Administrator", passwordHash: await hashPassword(password) },
    });
    console.log(`Akun awal dibuat: ${username}`);
  }

  for (const item of DATA) {
    const { history, ...laptop } = item;
    const row = await prisma.laptop.upsert({
      where: { kodeSby: laptop.kodeSby },
      update: laptop,
      create: laptop,
    });
    if (history?.length) {
      const existing = await prisma.handoverHistory.count({ where: { laptopId: row.id } });
      if (existing === 0) {
        await prisma.handoverHistory.createMany({
          data: history.map((h) => ({ laptopId: row.id, ...h })),
        });
      }
    }
  }
  const total = await prisma.laptop.count();
  console.log(`Seed selesai: ${DATA.length} laptop dummy diproses, total laptop di DB: ${total}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
