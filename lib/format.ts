const NAMA_HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const NAMA_BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

function bagianTanggal(iso: string) {
  const [tahun, bulan, tanggal] = iso.split("-").map(Number);
  if (!tahun || !bulan || !tanggal) return null;
  if (bulan < 1 || bulan > 12 || tanggal < 1 || tanggal > 31) return null;
  const cek = new Date(Date.UTC(tahun, bulan - 1, tanggal));
  if (
    cek.getUTCFullYear() !== tahun ||
    cek.getUTCMonth() !== bulan - 1 ||
    cek.getUTCDate() !== tanggal
  ) {
    return null;
  }
  return { tahun, bulan, tanggal };
}

/** Tanggal hari ini di zona waktu Indonesia (YYYY-MM-DD). */
export function hariIni(): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const ambil = (tipe: string) => parts.find((p) => p.type === tipe)?.value ?? "";
  return `${ambil("year")}-${ambil("month")}-${ambil("day")}`;
}

function geserHari(iso: string, offset: number): string {
  const b = bagianTanggal(iso);
  if (!b) return iso;
  const d = new Date(Date.UTC(b.tahun, b.bulan - 1, b.tanggal + offset));
  return d.toISOString().slice(0, 10);
}

export function tanggalRelatif(offset: number): string {
  return geserHari(hariIni(), offset);
}

/** Persentase bulat, aman untuk pembagi nol. */
export function persen(bagian: number, total: number): number {
  return total > 0 ? Math.round((bagian / total) * 100) : 0;
}

/** Benar bila ISO berformat YYYY-MM-DD dan tanggalnya ada di kalender. */
export function tanggalValid(iso: string): boolean {
  return bagianTanggal(iso) !== null;
}

/** Contoh: "Senin, 14 Des 2026" */
export function formatTanggal(iso: string): string {
  const b = bagianTanggal(iso);
  if (!b) return "—";
  const d = new Date(Date.UTC(b.tahun, b.bulan - 1, b.tanggal));
  return `${NAMA_HARI[d.getUTCDay()]}, ${b.tanggal} ${NAMA_BULAN[b.bulan - 1]} ${b.tahun}`;
}

/** Contoh: "14 Des 2026" */
export function formatTanggalPendek(iso: string): string {
  const b = bagianTanggal(iso);
  if (!b) return "—";
  return `${b.tanggal} ${NAMA_BULAN[b.bulan - 1]} ${b.tahun}`;
}

export function umur(tanggalLahir: string): number | null {
  const lahir = bagianTanggal(tanggalLahir);
  const kini = bagianTanggal(hariIni());
  if (!lahir || !kini) return null;
  let hasil = kini.tahun - lahir.tahun;
  if (kini.bulan < lahir.bulan || (kini.bulan === lahir.bulan && kini.tanggal < lahir.tanggal)) {
    hasil -= 1;
  }
  return hasil >= 0 && hasil < 100 ? hasil : null;
}

export function formatJam(jam: string): string {
  return jam ? `${jam} WIB` : "—";
}
