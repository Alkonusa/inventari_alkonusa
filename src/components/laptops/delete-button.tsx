"use client";

import { useState } from "react";
import { Trash2, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DeleteButton({ action }: { action: () => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await action();
    } finally {
      setSubmitting(false);
      setOpen(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium shadow-sm transition-all duration-200 border border-zinc-300 bg-white hover:bg-red-50 hover:text-red-700 active:scale-95"
        aria-label="Hapus laptop"
      >
        <Trash2 className="size-3.5" /> Hapus
      </button>

      {open && (
        <div
          role="alertdialog" aria-modal="true" aria-label="Konfirmasi hapus"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full border border-zinc-200">
            <h3 className="text-lg font-semibold text-zinc-900 mb-1">Yakin ingin menghapus?</h3>
            <p className="text-sm text-zinc-600 mb-6">
              Laptop beserta riwayat pemegangnya akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={submitting}
              >
                Batal
              </Button>
              <form onSubmit={handleSubmit} className="flex">
                <Button type="submit" variant="destructive" disabled={submitting}>
                  {submitting ? (
                    <span className="flex items-center gap-2">
                      <Check className="size-4 animate-spin" /> Menghapus…
                    </span>
                  ) : (
                    <>
                      <X className="size-4" /> Hapus
                    </>
                  )}
                </Button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
