"use client";

import { useActionState } from "react";
import type { FormState } from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createAccountAction } from "@/actions/account";

function FieldError({ errors, name }: { errors?: FormState["errors"]; name: string }) {
  const msg = errors?.[name]?.[0];
  return msg ? <p className="text-xs text-red-600 mt-1 flex items-center gap-1">{msg}</p> : null;
}

export function AccountForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(createAccountAction, { ok: false });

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
          {"✓"} {state.message}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="username">Username</Label>
          <Input id="username" name="username" required autoComplete="off" placeholder="mis. budi.santoso" className="mt-1.5" />
          <FieldError errors={state.errors} name="username" />
        </div>
        <div>
          <Label htmlFor="name">Nama Lengkap</Label>
          <Input id="name" name="name" required autoComplete="off" placeholder="Budi Santoso" className="mt-1.5" />
          <FieldError errors={state.errors} name="name" />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" required autoComplete="new-password" className="mt-1.5" />
          <p className="text-xs text-zinc-500 mt-1">Minimal 8 karakter.</p>
          <FieldError errors={state.errors} name="password" />
        </div>
        <div>
          <Label htmlFor="confirmPassword">Konfirmasi Password</Label>
          <Input id="confirmPassword" name="confirmPassword" type="password" required autoComplete="new-password" className="mt-1.5" />
          <FieldError errors={state.errors} name="confirmPassword" />
        </div>
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? "Menyimpan…" : "Tambah Akun"}
      </Button>
    </form>
  );
}
