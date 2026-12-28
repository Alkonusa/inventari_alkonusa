"use client";

import { useActionState } from "react";
import type { Laptop } from "@prisma/client";
import { STATUSES, STATUS_LABELS } from "@/lib/status";
import type { FormState } from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Props = {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  initial?: Laptop | null;
  submitLabel: string;
};

const SPECS: { name: keyof Laptop; label: string; placeholder?: string }[] = [
  { name: "processor", label: "Processor", placeholder: "Intel Core i5-1145G7" },
  { name: "ram", label: "Memori (RAM)", placeholder: "8GB / 4gb+4gb" },
  { name: "ssd", label: "SSD", placeholder: "SSD 256 GB / NVME 512 GB" },
  { name: "hdd", label: "Harddisk", placeholder: "500gb / 1 TB" },
  { name: "vga", label: "VGA", placeholder: "Nvidia MX350 2GB" },
  { name: "lcd", label: "LCD", placeholder: "14\"" },
];

function FieldError({ errors, name }: { errors?: FormState["errors"]; name: string }) {
  const msg = errors?.[name]?.[0];
  return msg ? <p className="text-xs text-red-600 mt-1 flex items-center gap-1">{msg}</p> : null;
}

export function LaptopForm({ action, initial, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, { ok: false });

  const isEdit = !!initial;

  return (
    <form action={formAction} className="space-y-6">
      {state.message && (
        <p
          className={
            state.ok
              ? "rounded-md bg-emerald-50 border border-emerald-200 px-3 py-2 text-sm text-emerald-700 flex items-center gap-2"
              : "rounded-md bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700 flex items-center gap-2"
          }
        >
          {state.ok ? "✓" : "✗"} {state.message}
        </p>
      )}

      <section className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="kodeSby">Kode SBY</Label>
          <Input
            id="kodeSby"
            name="kodeSby"
            defaultValue={initial?.kodeSby ?? ""}
            placeholder="001/INV/LPT — boleh kosong bila ada Kode JKT"
            className="mt-1.5"
          />
          <FieldError errors={state.errors} name="kodeSby" />
        </div>
        <div>
          <Label htmlFor="kodeJkt">Kode JKT</Label>
          <Input
            id="kodeJkt"
            name="kodeJkt"
            defaultValue={initial?.kodeJkt ?? ""}
            placeholder="IT/LPT-JKT/073"
            className="mt-1.5"
          />
          <FieldError errors={state.errors} name="kodeJkt" />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="item">Item (Merek/Tipe) *</Label>
          <Input
            id="item"
            name="item"
            required
            defaultValue={initial?.item ?? ""}
            placeholder="Laptop HP 14-CM0077AU"
            className="mt-1.5"
          />
          <FieldError errors={state.errors} name="item" />
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-zinc-900 flex items-center gap-2">
          🔧 Spesifikasi
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SPECS.map((s) => (
            <div key={s.name}>
              <Label htmlFor={s.name}>{s.label}</Label>
              <Input
                id={s.name}
                name={s.name}
                defaultValue={(initial?.[s.name] as string | null) ?? ""}
                placeholder={s.placeholder}
                className="mt-1.5"
              />
              <FieldError errors={state.errors} name={s.name} />
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-zinc-900 flex items-center gap-2">
          📋 History Pemegang (PI 1–PI 10)
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {([1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const).map((n) => (
            <div key={n}>
              <Label htmlFor={`pi${n}`}>PI {n}</Label>
              <Input
                id={`pi${n}`}
                name={`pi${n}`}
                defaultValue={(initial?.[`pi${n}` as keyof Laptop] as string | null) ?? ""}
                placeholder={`Pemegang PI ${n} (boleh kosong)`}
                className="mt-1.5"
              />
              <FieldError errors={state.errors} name={`pi${n}`} />
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-zinc-900 flex items-center gap-2">
          👤 Data Pemegang & Status
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="status">Status *</Label>
            <select
              id="status"
              name="status"
              required
              defaultValue={initial?.status ?? "AKTIF"}
              className="mt-1.5 flex h-10 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm shadow-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
            <FieldError errors={state.errors} name="status" />
          </div>
          <div>
            <Label htmlFor="jabatan">Jabatan Pemegang</Label>
            <Input
              id="jabatan"
              name="jabatan"
              defaultValue={initial?.jabatan ?? ""}
              placeholder="SPV, ADM, LOG, DRAF..."
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="currentHolder">Pemegang Saat Ini</Label>
            <Input
              id="currentHolder"
              name="currentHolder"
              defaultValue={initial?.currentHolder ?? ""}
              placeholder="Nama pemegang"
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="proyek">Proyek / Lokasi</Label>
            <Input
              id="proyek"
              name="proyek"
              defaultValue={initial?.proyek ?? ""}
              placeholder="DR. OEN, BALI MANDIRA..."
              className="mt-1.5"
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="notes">Catatan / Kondisi</Label>
            <Input
              id="notes"
              name="notes"
              defaultValue={initial?.notes ?? ""}
              placeholder="RUSAK (akan dikirim ke SBY), ..."
              className="mt-1.5"
            />
          </div>
        </div>
      </section>

      <div className="flex gap-2 pt-4 border-t border-zinc-200">
        <Button type="submit" disabled={pending} className="w-auto">
          {pending ? "Menyimpan…" : submitLabel}
        </Button>
        {isEdit && (
          <Button type="button" variant="outline" onClick={() => window.history.back()}>
            Kembali
          </Button>
        )}
      </div>
    </form>
  );
}
