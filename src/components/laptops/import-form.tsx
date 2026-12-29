"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { FileSpreadsheet, Upload, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { FormState } from "@/lib/validation";
import { confirmImportAction, cancelImportAction } from "@/actions/import";

type Preview =
  | {
      ok: true;
      token: string;
      fileName: string;
      sheetName: string;
      mode: string;
      totalRows: number;
      counts: { create: number; update: number; unchanged: number; skip: number };
      samples: {
        rowNumber: number;
        action: string;
        label: string;
        item: string;
        changes: Record<string, { from: string | number | null; to: string | number | null }>;
      }[];
    }
  | {
      ok: false;
      error: string;
      sheetName?: string;
      errors?: { row: number; message: string }[];
      errorCount?: number;
      totalRows?: number;
    };

export function ImportForm() {
  const router = useRouter();
  const [mode, setMode] = useState<"sync" | "add-only">("sync");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [checking, setChecking] = useState(false);
  const [checkError, setCheckError] = useState<string | null>(null);

  const [state, confirmAction, confirming] = useActionState<FormState, FormData>(confirmImportAction, { ok: false });

  async function handleCheck(e: React.FormEvent) {
    e.preventDefault();
    setCheckError(null);
    setPreview(null);
    if (!file) {
      setCheckError("Pilih file .xlsx terlebih dahulu.");
      return;
    }
    setChecking(true);
    try {
      const fd = new FormData();
      fd.set("file", file);
      fd.set("mode", mode);
      const res = await fetch("/api/import/preview", { method: "POST", body: fd });
      const data = (await res.json().catch(() => null)) as Preview | null;
      if (!data) {
        setCheckError("Server tidak memberikan respons yang valid. Coba lagi.");
        return;
      }
      setPreview(data);
      if (!data.ok) setCheckError(data.error);
    } catch {
      setCheckError("Gagal menghubungi server. Periksa koneksi lalu coba lagi.");
    } finally {
      setChecking(false);
    }
  }

  async function handleCancel() {
    if (preview?.ok) await cancelImportAction(preview.token).catch(() => {});
    setPreview(null);
    setFile(null);
    setCheckError(null);
    router.refresh();
  }

  const done = state.ok;

  return (
    <div className="space-y-6">
      {state.message && (
        <p
          className={
            state.ok
              ? "rounded-md bg-emerald-50 border border-emerald-200 px-3 py-2 text-sm text-emerald-700 flex items-center gap-2"
              : "rounded-md bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700 flex items-center gap-2"
          }
        >
          {state.ok ? <Check className="size-4 shrink-0" /> : <X className="size-4 shrink-0" />} {state.message}
        </p>
      )}

      {!done && (
        <form onSubmit={handleCheck} className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm space-y-4">
          <div>
            <Label htmlFor="file">File Excel (.xlsx)</Label>
            <Input
              id="file"
              type="file"
              accept=".xlsx"
              className="mt-1.5"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
            <p className="text-xs text-zinc-500 mt-1">
              Sheet <strong>MASTER LAPTOP</strong>, data mulai baris ke-9. Maksimal 5 MB dan 2.000 baris.
              File hanya diperiksa dulu — belum ada data yang diubah.
            </p>
          </div>

          <div>
            <Label htmlFor="mode">Mode impor</Label>
            <select
              id="mode"
              value={mode}
              onChange={(e) => setMode(e.target.value as "sync" | "add-only")}
              className="mt-1 h-9 rounded-md border border-zinc-300 bg-white px-2 text-sm w-full sm:w-80"
            >
              <option value="sync">Sinkron — perbarui yang cocok, tambah yang baru</option>
              <option value="add-only">Tambah baru saja — lewati yang sudah ada</option>
            </select>
            <p className="text-xs text-zinc-500 mt-1">
              Mode sinkron menimpa isi laptop yang cocok dengan nilai dari Excel. Periksa pratinjau perubahan sebelum menerapkan.
            </p>
          </div>

          {checkError && !preview?.ok && (
            <p className="rounded-md bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">{checkError}</p>
          )}

          <Button type="submit" disabled={checking || !file}>
            {checking ? "Memeriksa…" : (<><Upload className="size-4" /> Periksa File</>)}
          </Button>
        </form>
      )}

      {preview && !preview.ok && preview.errors && (
        <section className="rounded-xl border border-red-200 bg-red-50 p-5">
          <h2 className="text-base font-semibold text-red-800 mb-1">Baris bermasalah ({preview.errorCount})</h2>
          <p className="text-sm text-red-700 mb-3">
            Impor diblokir seluruhnya. Perbaiki baris berikut di file Excel, lalu unggah ulang.
          </p>
          <ul className="list-disc pl-5 text-sm text-red-700 space-y-1 max-h-64 overflow-y-auto">
            {preview.errors.map((err, i) => (
              <li key={i}>Baris {err.row}: {err.message}</li>
            ))}
          </ul>
          {(preview.errorCount ?? 0) > preview.errors.length && (
            <p className="text-xs text-red-600 mt-2">…dan {preview.errorCount! - preview.errors.length} error lainnya.</p>
          )}
        </section>
      )}

      {preview?.ok && !done && (
        <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm space-y-4">
          <h2 className="text-base font-semibold text-zinc-900 flex items-center gap-2">
            <FileSpreadsheet className="size-5" /> Pratinjau: {preview.fileName}
          </h2>
          <p className="text-sm text-zinc-600">
            Sheet <strong>{preview.sheetName}</strong> · {preview.totalRows} baris data · mode{" "}
            <strong>{preview.mode === "add-only" ? "Tambah baru saja" : "Sinkron"}</strong>
          </p>

          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            {[
              ["Baru", preview.counts.create],
              ["Diperbarui", preview.counts.update],
              ["Tidak berubah", preview.counts.unchanged],
              ["Dilewati", preview.counts.skip],
            ].map(([label, n]) => (
              <div key={label} className="rounded-lg bg-zinc-50 border border-zinc-200 px-3 py-2">
                <dt className="text-xs text-zinc-500">{label}</dt>
                <dd className="text-lg font-semibold text-zinc-900">{n}</dd>
              </div>
            ))}
          </dl>

          {preview.samples.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-zinc-900 mb-2">Contoh perubahan (maks. 10)</h3>
              <ul className="space-y-2 text-sm text-zinc-700">
                {preview.samples.map((s, i) => (
                  <li key={i} className="rounded-lg bg-zinc-50 border border-zinc-200 px-3 py-2">
                    <span className="font-medium">{s.action === "create" ? "Tambah" : "Ubah"} baris {s.rowNumber}</span>{" "}
                    — {s.label} ({s.item})
                    {Object.keys(s.changes).length > 0 && (
                      <span className="block text-xs text-zinc-500 mt-0.5">
                        {Object.entries(s.changes)
                          .slice(0, 5)
                          .map(([k, v]) => `${k}: ${v.from ?? "—"} → ${v.to ?? "—"}`)
                          .join("; ")}
                        {Object.keys(s.changes).length > 5 && " …"}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <form action={confirmAction} className="flex flex-wrap gap-2">
            <input type="hidden" name="token" value={preview.token} />
            <Button type="submit" disabled={confirming}>
              {confirming ? "Mengimpor…" : "Terapkan Impor"}
            </Button>
            <Button type="button" variant="outline" onClick={handleCancel} disabled={confirming}>
              Batal
            </Button>
          </form>
          <p className="text-xs text-zinc-500">Pratinjau berlaku 15 menit. Semua perubahan ditulis dalam satu transaksi dan tercatat di Log Aktivitas.</p>
        </section>
      )}

      {done && (
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={() => { setPreview(null); setFile(null); }}>
            Impor File Lain
          </Button>
          <a href="/laptops">
            <Button type="button">Lihat Master Laptop</Button>
          </a>
        </div>
      )}
    </div>
  );
}
