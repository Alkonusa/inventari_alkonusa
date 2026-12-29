import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { AccountForm } from "@/components/accounts/account-form";
import { AccountDeleteButton } from "@/components/accounts/account-delete-button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

function fmtDate(d: Date) {
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(d);
}

export default async function AccountsPage() {
  const currentUser = await requireUser();
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "asc" },
    select: { id: true, username: true, name: true, createdAt: true },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-zinc-900">Kelola Akun</h1>
        <p className="text-sm text-zinc-500 mt-1">
          Semua akun aktif memiliki akses penuh yang sama (CRUD laptop, serah terima, export, kelola akun, dan log aktivitas).
          Kamu login sebagai <strong>{currentUser.name}</strong> ({currentUser.username}).
        </p>
      </div>

      <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold text-zinc-900 mb-1">Tambah Akun</h2>
        <p className="text-sm text-zinc-500 mb-4">Akun baru langsung bisa login dengan username dan password yang dibuat di sini.</p>
        <AccountForm />
      </section>

      <section>
        <h2 className="text-base font-semibold text-zinc-900 mb-3">Daftar Akun ({users.length})</h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Username</TableHead>
              <TableHead>Nama</TableHead>
              <TableHead>Dibuat</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((u) => {
              const isSelf = u.id === currentUser.id;
              const isLast = users.length <= 1;
              return (
                <TableRow key={u.id}>
                  <TableCell className="font-medium">{u.username}</TableCell>
                  <TableCell>{u.name}</TableCell>
                  <TableCell className="text-zinc-600">{fmtDate(u.createdAt)}</TableCell>
                  <TableCell>
                    {isSelf ? (
                      <Badge className="bg-zinc-900 text-zinc-50">Sedang login</Badge>
                    ) : (
                      <span className="text-zinc-400 text-xs">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <AccountDeleteButton
                      id={u.id}
                      username={u.username}
                      name={u.name}
                      disabled={isSelf || isLast}
                      disabledReason={isSelf ? "Akun sendiri" : isLast ? "Akun terakhir" : undefined}
                    />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        {users.length <= 1 && (
          <p className="text-xs text-zinc-500 mt-2">Akun terakhir tidak bisa dihapus. Tambah akun lain dulu bila ingin menghapus akun ini.</p>
        )}
      </section>
    </div>
  );
}
