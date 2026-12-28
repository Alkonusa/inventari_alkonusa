import { createLaptopAction } from "@/actions/laptop";
import { LaptopForm } from "@/components/laptops/laptop-form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function NewLaptopPage() {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900">Tambah Laptop</h1>
          <p className="text-sm text-zinc-500 mt-1">Isi data inventaris laptop baru.</p>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Form Laptop Baru</CardTitle>
          <CardDescription>Masukkan semua detail spesifikasi dan pemegang laptop.</CardDescription>
        </CardHeader>
        <CardContent>
          <LaptopForm action={createLaptopAction} submitLabel="Simpan Laptop" />
        </CardContent>
      </Card>
    </div>
  );
}
