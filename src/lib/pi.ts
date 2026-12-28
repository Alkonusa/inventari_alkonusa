export const MAX_PI = 10;

export const PI_FIELDS = [
  "pi1",
  "pi2",
  "pi3",
  "pi4",
  "pi5",
  "pi6",
  "pi7",
  "pi8",
  "pi9",
  "pi10",
] as const;

export type PiField = (typeof PI_FIELDS)[number];

type PiHolder = Partial<Record<PiField, string | null | undefined>>;

/** Nilai PI ke-n (1-based) dari sebuah laptop; null bila kosong. */
export function piValue(laptop: PiHolder, n: number): string | null {
  if (n < 1 || n > MAX_PI) return null;
  const v = laptop[PI_FIELDS[n - 1]];
  return v && v.trim() !== "" ? v : null;
}

/** Jumlah kolom PI yang perlu ditampilkan: minimal 5, atau sampai PI terisi terakhir. */
export function piColumnCount(laptop: PiHolder, minimum = 5): number {
  let last = 0;
  for (let n = 1; n <= MAX_PI; n++) if (piValue(laptop, n)) last = n;
  return Math.max(minimum, last);
}

/** Objek { pi1..pi10 } dari array nilai (indeks 0 = PI 1); kosong -> null. */
export function piObject(values: (string | null | undefined)[]): Record<PiField, string | null> {
  const out = {} as Record<PiField, string | null>;
  PI_FIELDS.forEach((f, i) => {
    const v = values[i];
    out[f] = v && String(v).trim() !== "" ? String(v).trim() : null;
  });
  return out;
}
