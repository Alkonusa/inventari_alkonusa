import { createReadStream } from "node:fs";
import { mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";

export const IMPORT_TMP_MAX_AGE_MS = 15 * 60 * 1000;
const TOKEN_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type ImportTmpMeta = {
  fileName: string;
  mode: "sync" | "add-only";
  actorId: number;
  createdAt: number;
};

/** Folder file impor sementara. Di Docker diarahkan ke volume lewat IMPORT_TMP_DIR. */
export function importTmpDir(): string {
  return process.env.IMPORT_TMP_DIR || path.join(process.cwd(), ".import-tmp");
}

export function isValidToken(token: string): boolean {
  return TOKEN_RE.test(token);
}

function filePath(token: string, suffix: string) {
  return path.join(importTmpDir(), `${token}${suffix}`);
}

export async function saveImportTmp(token: string, buf: Buffer, meta: ImportTmpMeta) {
  await mkdir(importTmpDir(), { recursive: true });
  await writeFile(filePath(token, ".xlsx"), buf);
  await writeFile(filePath(token, ".json"), JSON.stringify(meta));
}

export async function readImportTmp(token: string): Promise<{ buf: Buffer; meta: ImportTmpMeta } | null> {
  if (!isValidToken(token)) return null;
  try {
    const [bufRaw, metaRaw] = await Promise.all([
      readFile(filePath(token, ".xlsx")),
      readFile(filePath(token, ".json"), "utf8"),
    ]);
    const meta = JSON.parse(metaRaw) as ImportTmpMeta;
    if (Date.now() - meta.createdAt > IMPORT_TMP_MAX_AGE_MS) {
      await deleteImportTmp(token);
      return null;
    }
    return { buf: bufRaw, meta };
  } catch {
    return null;
  }
}

export async function deleteImportTmp(token: string) {
  if (!isValidToken(token)) return;
  await Promise.allSettled([
    rm(filePath(token, ".xlsx"), { force: true }),
    rm(filePath(token, ".json"), { force: true }),
  ]);
}

/** Hapus file impor kedaluwarsa dari folder sementara. */
export async function cleanupImportTmp() {
  const dir = importTmpDir();
  let names: string[];
  try {
    names = await readdir(dir);
  } catch {
    return;
  }
  const now = Date.now();
  const tokens = new Set(names.map((n) => n.replace(/\.(xlsx|json)$/, "")).filter(isValidToken));
  for (const token of tokens) {
    try {
      const s = await stat(filePath(token, ".json")).catch(() => stat(filePath(token, ".xlsx")));
      if (now - s.mtimeMs > IMPORT_TMP_MAX_AGE_MS) await deleteImportTmp(token);
    } catch { /* abaikan */ }
  }
}

export function streamImportTmp(token: string): string {
  return filePath(token, ".xlsx");
}

export { createReadStream };
