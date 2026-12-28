"use client";

import { useState } from "react";
import Link from "next/link";
import { Pencil, Check, X, Plus } from "lucide-react";
import { updateLaptopInlineAction } from "@/actions/laptop";
import { STATUSES, STATUS_LABELS } from "@/lib/status";
import { MAX_PI, PI_FIELDS, type PiField } from "@/lib/pi";
import { cn } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/badge";

export type InventoryRow = {
  id: number;
  sequenceNo: number | null;
  kodeSby: string | null;
  kodeJkt: string | null;
  item: string;
  processor: string | null;
  ram: string | null;
  ssd: string | null;
  hdd: string | null;
  vga: string | null;
  lcd: string | null;
} & Record<PiField, string | null> & {
    status: string;
    currentHolder: string | null;
    jabatan: string | null;
    proyek: string | null;
    notes: string | null;
  };

type TextField = Exclude<keyof InventoryRow, "id" | "sequenceNo" | "status">;

const inputCls =
  "h-9 w-full min-w-[6rem] rounded-md border border-zinc-300 bg-white px-2 text-xs shadow-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-blue-500";

function statusLabelFor(s: string) {
  return (STATUS_LABELS as Record<string, string>)[s] ?? s;
}

export function InventoryTable({
  rows,
  piCols: initialPiCols,
}: {
  rows: InventoryRow[];
  piCols: number;
}) {
  const [piCols, setPiCols] = useState(Math.min(MAX_PI, Math.max(5, initialPiCols)));
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState<InventoryRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const piFields = PI_FIELDS.slice(0, piCols);

  function startEdit(row: InventoryRow) {
    setError(null);
    setDraft({ ...row });
    setEditingId(row.id);
  }

  function cancel() {
    setEditingId(null);
    setDraft(null);
    setError(null);
  }

  async function save() {
    if (!draft) return;
    setSaving(true);
    setError(null);
    const payload: Record<string, string> = {};
    (Object.keys(draft) as (keyof InventoryRow)[]).forEach((k) => {
      if (k === "id" || k === "sequenceNo") return;
      payload[k] = draft[k] == null ? "" : String(draft[k]);
    });
    const res = await updateLaptopInlineAction(draft.id, payload);
    setSaving(false);
    if (!res.ok) {
      const first = res.errors ? Object.values(res.errors).flat()[0] : undefined;
      setError(res.message ?? first ?? "Gagal menyimpan.");
      return;
    }
    setEditingId(null);
    setDraft(null);
  }

  const set = (field: TextField, value: string) => {
    setDraft((d) => (d ? { ...d, [field]: value } : d));
  };

  function Cell({
    row,
    field,
    className,
    wide,
  }: {
    row: InventoryRow;
    field: TextField;
    className?: string;
    wide?: boolean;
  }) {
    const editing = editingId === row.id && draft;
    const value = editing ? draft[field] : row[field];
    if (editing) {
      return (
        <td className={cn("px-1.5 py-1 align-top", className)}>
          <input
            className={inputCls}
            value={value ?? ""}
            onChange={(e) => set(field, e.target.value)}
            aria-label={field}
            autoComplete="off"
          />
        </td>
      );
    }
    return (
      <td
        className={cn(
          "px-2 py-2 align-top whitespace-pre-wrap break-words text-zinc-900",
          wide ? "min-w-48" : "min-w-32",
          className
        )}
      >
        {value && String(value).trim() !== "" ? (
          String(value)
        ) : (
          <span className="text-zinc-400">—</span>
        )}
      </td>
    );
  }

  const headCls =
    "border border-zinc-200 bg-zinc-50 px-2 py-2 text-left text-[10px] font-semibold uppercase tracking-wider text-zinc-500 whitespace-nowrap";
  const actionBtn =
    "inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium shadow-sm transition-all duration-200 active:scale-95";

  return (
    <div>
      {error && (
        <p className="mb-3 rounded-md bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700 flex items-center gap-2">
          <X className="size-4" /> {error}
        </p>
      )}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="text-xs text-zinc-500">Tampilkan PI 1–PI {piCols}</span>
        {piCols < MAX_PI && (
          <button
            type="button"
            className={cn(actionBtn, "border border-zinc-300 bg-white hover:bg-zinc-100 hover:text-zinc-900")}
            onClick={() => setPiCols((c) => Math.min(MAX_PI, c + 1))}
          >
            <Plus className="size-3.5" /> Tambah PI
          </button>
        )}
        {piCols > 5 && (
          <button
            type="button"
            className={cn(actionBtn, "border border-zinc-300 bg-white hover:bg-zinc-100 hover:text-zinc-900")}
            onClick={() => setPiCols((c) => Math.max(5, c - 1))}
          >
            Kurangi PI
          </button>
        )}
        <span className="text-xs text-zinc-400">Klik Edit di kolom kanan untuk mengubah isi baris.</span>
      </div>

      <div className="overflow-x-auto rounded-md border border-zinc-200 shadow-sm">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <th className={headCls} rowSpan={2}>No</th>
              <th className={headCls} rowSpan={2}>KODE SBY</th>
              <th className={headCls} rowSpan={2}>KODE JKT</th>
              <th className={headCls} colSpan={7}>SPESIFIKASI KOMPUTER</th>
              <th className={headCls} colSpan={piCols}>HISTORY PEMEGANG (PI)</th>
              <th className={headCls} rowSpan={2}>Pemegang Saat Ini</th>
              <th className={headCls} rowSpan={2}>Jabatan</th>
              <th className={headCls} rowSpan={2}>Proyek</th>
              <th className={headCls} rowSpan={2}>Catatan / Kondisi</th>
              <th className={headCls} rowSpan={2}>Status</th>
              <th className={cn(headCls, "sticky right-0 z-10 bg-zinc-50")} rowSpan={2}>Aksi</th>
            </tr>
            <tr>
              <th className={headCls}>Item</th>
              <th className={headCls}>Processor</th>
              <th className={headCls}>Memori</th>
              <th className={headCls}>SSD</th>
              <th className={headCls}>Harddisk</th>
              <th className={headCls}>VGA</th>
              <th className={headCls}>LCD</th>
              {piFields.map((f, i) => (
                <th key={f} className={headCls}>PI {i + 1}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => {
              const editing = editingId === row.id;
              const displayNo = row.sequenceNo ?? i + 1;
              return (
                <tr
                  key={row.id}
                  className={cn(
                    "border-b border-zinc-100 transition-colors duration-150",
                    editing ? "bg-amber-50" : "hover:bg-zinc-50"
                  )}
                >
                  <td className="px-2 py-2 align-top tabular-nums whitespace-nowrap text-zinc-500">
                    <Link href={`/laptops/${row.id}`} className="hover:underline font-medium text-zinc-900" title="Buka detail">
                      {displayNo}
                    </Link>
                  </td>
                  <Cell row={row} field="kodeSby" className="font-medium whitespace-nowrap" />
                  <Cell row={row} field="kodeJkt" className="whitespace-nowrap" />
                  <Cell row={row} field="item" wide />
                  <Cell row={row} field="processor" wide />
                  <Cell row={row} field="ram" />
                  <Cell row={row} field="ssd" />
                  <Cell row={row} field="hdd" />
                  <Cell row={row} field="vga" />
                  <Cell row={row} field="lcd" />
                  {piFields.map((f) => (
                    <Cell key={f} row={row} field={f} wide />
                  ))}
                  <Cell row={row} field="currentHolder" wide />
                  <Cell row={row} field="jabatan" />
                  <Cell row={row} field="proyek" wide />
                  <Cell row={row} field="notes" wide />
                  <td className="px-2 py-2 align-top whitespace-nowrap">
                    {editing && draft ? (
                      <select
                        className={inputCls + " min-w-[10rem]"}
                        value={draft.status}
                        onChange={(e) => setDraft({ ...draft, status: e.target.value })}
                        aria-label="status"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {STATUS_LABELS[s]}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span title={statusLabelFor(row.status)}>
                        <StatusBadge status={row.status} />
                      </span>
                    )}
                  </td>
                  <td className="sticky right-0 z-10 bg-inherit px-2 py-2 align-top whitespace-nowrap shadow-[-4px_0_6px_-4px_rgba(0,0,0,0.3)]">
                    {editing ? (
                      <div className="flex gap-1">
                        <button
                          type="button"
                          disabled={saving}
                          onClick={save}
                          className={cn(actionBtn, "bg-zinc-900 text-white hover:bg-zinc-800 disabled:opacity-50")}
                        >
                          <Check className="size-3.5" /> {saving ? "Menyimpan…" : "Simpan"}
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={cancel}
                          className={cn(actionBtn, "border border-zinc-300 bg-white hover:bg-zinc-100")}
                        >
                          <X className="size-3.5" /> Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => startEdit(row)}
                        className={cn(actionBtn, "border border-zinc-300 bg-white hover:bg-zinc-100 hover:text-zinc-900")}
                      >
                        <Pencil className="size-3.5" /> Edit
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={20} className="px-6 py-12 text-center text-zinc-500">
                  <p className="flex flex-col items-center gap-2">
                    <span className="text-zinc-400">📭</span>
                    Tidak ada laptop yang cocok dengan filter.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
