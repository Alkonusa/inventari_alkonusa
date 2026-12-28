import { Lock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  const { error, next } = await searchParams;
  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-zinc-100 px-4">
      <form action="/api/auth/login" method="post" className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-8 shadow-lg">
        <div className="space-y-1 text-center mb-8">
          <p className="text-[11px] text-zinc-500 uppercase tracking-wider">PT. Alkonusa Teknik Interkon</p>
          <h1 className="flex items-center justify-center gap-2 text-lg font-semibold text-zinc-900">
            <Lock className="size-5" /> Login Inventaris Laptop ATI
          </h1>
          <p className="text-sm text-zinc-500">Sesi berlaku 1 jam.</p>
        </div>
        {error && (
          <p className="rounded-md bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700 mb-6">
            Username atau password salah.
          </p>
        )}
        <input type="hidden" name="next" value={next ?? "/"} />
        <div className="space-y-1.5">
          <Label htmlFor="username">Username</Label>
          <Input id="username" name="username" autoComplete="username" required autoFocus />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" autoComplete="current-password" required />
        </div>
        <Button type="submit" className="w-full mt-2">
          Masuk
        </Button>
      </form>
    </main>
  );
}
