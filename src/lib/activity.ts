import { headers } from "next/headers";
import { prisma } from "./db";

export type Actor = { id: number; username: string };

type LogInput = {
  actor: Actor | null;
  actorUsername?: string;
  action: string;
  entityType?: string;
  entityId?: string | number;
  summary: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
  userAgent?: string | null;
};

type Tx = { activityLog: typeof prisma.activityLog };

export async function requestMeta() {
  const h = await headers();
  const fwd = h.get("x-forwarded-for");
  return {
    ipAddress: fwd ? fwd.split(",")[0].trim() : h.get("x-real-ip"),
    userAgent: h.get("user-agent"),
  };
}

/** Tulis satu baris activity log. Bila `tx` diberikan, ikut transaksi itu. */
export async function logActivity(input: LogInput, tx?: Tx) {
  const meta = input.ipAddress === undefined && input.userAgent === undefined
    ? await requestMeta().catch(() => ({ ipAddress: null, userAgent: null }))
    : { ipAddress: input.ipAddress ?? null, userAgent: input.userAgent ?? null };
  const data = {
    actorId: input.actor?.id ?? null,
    actorUsername: input.actorUsername ?? input.actor?.username ?? "(tidak diketahui)",
    action: input.action,
    entityType: input.entityType ?? null,
    entityId: input.entityId != null ? String(input.entityId) : null,
    summary: input.summary,
    metadata: input.metadata ? JSON.stringify(input.metadata) : null,
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent,
  };
  if (tx) return tx.activityLog.create({ data });
  return prisma.activityLog.create({ data });
}

/** Ringkasan perubahan field (lama → baru) untuk log update. */
export function diffSummary(before: Record<string, unknown>, after: Record<string, unknown>): Record<string, { from: unknown; to: unknown }> {
  const diff: Record<string, { from: unknown; to: unknown }> = {};
  for (const k of Object.keys(after)) {
    const a = after[k] ?? null;
    const b = before[k] ?? null;
    if (a !== b) diff[k] = { from: b, to: a };
  }
  return diff;
}

export function formatDiff(diff: Record<string, { from: unknown; to: unknown }>): string {
  const parts = Object.entries(diff).map(
    ([k, v]) => `${k}: ${v.from ?? "—"} → ${v.to ?? "—"}`,
  );
  return parts.length ? parts.join("; ") : "tidak ada perubahan";
}
