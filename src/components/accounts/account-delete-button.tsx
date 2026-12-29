"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteAccountAction } from "@/actions/account";

export function AccountDeleteButton({
  id,
  username,
  name,
  disabled,
  disabledReason,
}: {
  id: number;
  username: string;
  name: string;
  disabled?: boolean;
  disabledReason?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleDelete() {
    setError(null);
    startTransition(async () => {
      try {
        await deleteAccountAction(id);
        setOpen(false);
        router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Gagal menghapus akun.");
        setOpen(false);
      }
    });
  }

  if (disabled) {
    return (
      <span className="text-xs text-zinc-400" title={disabledReason}>
        {disabledReason ?? "—"}
      </span>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium shadow-sm transition-all duration-200 border border-zinc-300 bg-white hover:bg-red-50 hover:text-red-700 active:scale-95"
        aria-label={`Hapus akun ${username}`}
      >
        <Trash2 className="size-3.5" /> Hapus
      </button>

      {error && (
        <p className="mt-2 rounded-md bg-red-50 border border-red-200 px-2 py-1 text-xs text-red-700">{error}</p>
      )}

      {open && (
        <div
          role="alertdialog" aria-modal="true" aria-label="Konfirmasi hapus akun"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}
        >
          <div className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full border border-zinc-200">
            <h3 className="text-lg font-semibold text-zinc-900 mb-1">Hapus akun {username}?</h3>
            <p className="text-sm text-zinc-600 mb-6">
              Akun {name} ({username}) akan dihapus permanen dan semua sesinya langsung tidak berlaku.
              Riwayat aktivitasnya tetap tersimpan di log. Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={pending}>
                Batal
              </Button>
              <Button type="button" variant="destructive" onClick={handleDelete} disabled={pending}>
                {pending ? (
                  <span className="flex items-center gap-2"><Check className="size-4 animate-spin" /> Menghapus…</span>
                ) : (
                  <><X className="size-4" /> Hapus Akun</>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
