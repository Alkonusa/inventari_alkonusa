// Pemulihan darurat: buat akun bila tidak ada yang bisa login.
// Pakai: npx tsx prisma/create-admin.ts <username> <password> ["Nama Lengkap"]
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();

async function main() {
  const [usernameRaw, password, name] = process.argv.slice(2);
  if (!usernameRaw || !password) {
    console.error('Pakai: npx tsx prisma/create-admin.ts <username> <password> ["Nama Lengkap"]');
    process.exit(1);
  }
  const username = usernameRaw.trim().toLowerCase();
  const existing = await prisma.user.findUnique({ where: { username } });
  if (existing) {
    console.error(`Username ${username} sudah ada.`);
    process.exit(1);
  }
  const user = await prisma.user.create({
    data: { username, name: name?.trim() || username, passwordHash: await hashPassword(password) },
  });
  console.log(`Akun dibuat: ${user.username} (${user.name})`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
