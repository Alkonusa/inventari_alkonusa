"use client";

import { useActionState } from "react";
import { STATUSES, STATUS_LABELS } from "@/lib/status";
import type { FormState } from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Props = {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
};

export function HandoverForm({ action }: Props) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, { ok: false });

  return (
    <form action={formAction} className="space-y-4">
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
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor="currentHolder">Pemegang Baru *</Label>
          <Input id="currentHolder" name="currentHolder" required placeholder="Nama pemegang baru" className="mt-1.5" />
          {state.errors?.currentHolder?.[0] && (
            <p className="text-xs text-red-600 mt-1">{state.errors.currentHolder[0]}</p>
          )}
        </div>
        <div>
          <Label htmlFor="jabatan">Jabatan</Label>
          <Input id="jabatan" name="jabatan" placeholder="SPV, ADM, LOG..." className="mt-1.5" />
        </div>
        <div>
          <Label htmlFor="proyek">Proyek / Lokasi</Label>
          <Input id="proyek" name="proyek" placeholder="Nama proyek" className="mt-1.5" />
        </div>
        <div>
          <Label htmlFor="status">Status *</Label>
          <select
            id="status"
            name="status"
            required
            defaultValue="AKTIF"
            className="mt-1.5 flex h-10 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm shadow-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-blue-500"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
          {state.errors?.status?.[0] && <p className="text-xs text-red-600 mt-1">{state.errors.status[0]}</p>}
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="notes">Catatan Serah Terima</Label>
          <Input id="notes" name="notes" placeholder="Keterangan kondisi saat serah terima" className="mt-1.5" />
          {state.errors?.notes?.[0] && <p className="text-xs text-red-600 mt-1">{state.errors.notes[0]}</p>}
        </div>
      </div>
      <Button type="submit" disabled={pending} className="w-auto">
        {pending ? "Menyimpan…" : "Simpan Serah Terima"}
      </Button>
    </form>
  );
}
