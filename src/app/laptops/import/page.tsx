import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { ImportForm } from "@/components/laptops/import-form";

export const dynamic = "force-dynamic";

export default async function ImportPage() {
  await requireUser();
  return (
    <div className="max-w-3xl space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-zinc-900">Import Excel</h1>
        <p className="text-sm text-zinc-500 mt-1">
          Unggah file inventaris, periksa pratinjau perubahan, lalu terapkan. Pencocokan laptop berdasarkan
          Kode SBY / Kode JKT. File asli tidak disimpan — hanya salinan sementara untuk pratinjau (±15 menit).{" "}
          <Link href="/laptops" className="underline underline-offset-2 text-zinc-700 hover:text-zinc-900">
            Kembali ke Master Laptop
          </Link>
        </p>
      </div>
      <ImportForm />
    </div>
  );
}
