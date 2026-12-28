type SpecLaptop = {
  kodeSby: string | null;
  kodeJkt?: string | null;
  item: string;
  processor?: string | null;
  ram?: string | null;
  ssd?: string | null;
  hdd?: string | null;
  vga?: string | null;
  lcd?: string | null;
};

/** Gabungan gaya kolom K pada Excel: kode + spek, nilai kosong dilewati. */
export function specGabungan(l: SpecLaptop): string {
  return [l.kodeSby, l.kodeJkt, l.item, l.processor, l.ram, l.ssd, l.hdd, l.vga, l.lcd]
    .filter((v) => v != null && String(v).trim() !== "")
    .join("  ");
}
