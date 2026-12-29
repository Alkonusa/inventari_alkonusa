import { z } from "zod";
import { STATUSES } from "./status";
import { PI_FIELDS } from "./pi";

const optionalText = z
  .string()
  .trim()
  .max(500)
  .optional()
  .transform((v) => (v === "" ? undefined : v));

const codeText = z
  .string()
  .trim()
  .max(100)
  .optional()
  .transform((v) => (v === "" ? undefined : v));

const piShape = Object.fromEntries(PI_FIELDS.map((f) => [f, optionalText])) as Record<
  (typeof PI_FIELDS)[number],
  typeof optionalText
>;

export const laptopSchema = z
  .object({
    // Salah satu kode wajib terisi (baris Excel ada yang hanya Kode JKT).
    kodeSby: codeText,
    kodeJkt: codeText,
    item: z.string().trim().min(1, "Item wajib diisi").max(200),
    processor: optionalText,
    ram: optionalText,
    ssd: optionalText,
    hdd: optionalText,
    vga: optionalText,
    lcd: optionalText,
    ...piShape,
    status: z.enum(STATUSES, { message: "Status tidak valid" }),
    currentHolder: optionalText,
    jabatan: optionalText,
    proyek: optionalText,
    notes: optionalText,
  })
  .refine((d) => !!d.kodeSby || !!d.kodeJkt, {
    message: "Kode SBY atau Kode JKT wajib diisi",
    path: ["kodeSby"],
  });

export type LaptopInput = z.infer<typeof laptopSchema>;

export const handoverSchema = z.object({
  currentHolder: z.string().trim().min(1, "Pemegang baru wajib diisi").max(200),
  jabatan: optionalText,
  proyek: optionalText,
  status: z.enum(STATUSES, { message: "Status tidak valid" }),
  notes: optionalText,
});

export type HandoverInput = z.infer<typeof handoverSchema>;

export const accountSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(3, "Username minimal 3 karakter")
      .max(32, "Username maksimal 32 karakter")
      .regex(/^[a-zA-Z0-9_.-]+$/, "Username hanya boleh huruf, angka, titik, strip, underscore"),
    name: z.string().trim().min(1, "Nama wajib diisi").max(80),
    password: z.string().min(8, "Password minimal 8 karakter").max(200),
    confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Konfirmasi password tidak sama",
    path: ["confirmPassword"],
  });

export type AccountInput = z.infer<typeof accountSchema>;

export type FormState = {
  ok: boolean;
  errors?: Record<string, string[] | undefined>;
  message?: string;
};
