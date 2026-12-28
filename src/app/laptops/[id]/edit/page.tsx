import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { updateLaptopAction } from "@/actions/laptop";
import { LaptopForm } from "@/components/laptops/laptop-form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function EditLaptopPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const laptopId = parseInt(id, 10);
  if (Number.isNaN(laptopId)) notFound();

  const laptop = await prisma.laptop.findUnique({ where: { id: laptopId } });
  if (!laptop) notFound();

  const action = updateLaptopAction.bind(null, laptop.id);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900">Edit Laptop</h1>
          <p className="text-sm text-zinc-500 mt-1">
            {laptop.kodeSby} — {laptop.item}
          </p>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Form Edit Data Laptop</CardTitle>
          <CardDescription>Ubah spesifikasi dan data pemegang laptop ini.</CardDescription>
        </CardHeader>
        <CardContent>
          <LaptopForm action={action} initial={laptop} submitLabel="Simpan Perubahan" />
        </CardContent>
      </Card>
    </div>
  );
}
