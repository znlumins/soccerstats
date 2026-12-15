import { LABEL_POSISI, getStatistikPemain } from "@/lib/data";
import { hariIni, persen } from "@/lib/format";

export const dynamic = "force-dynamic";

function sel(nilai: string | number): string {
  const s = String(nilai);
  return /[",\n\r;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Unduh rekap statistik dan kehadiran pemain sebagai CSV. */
export async function GET() {
  const baris = await getStatistikPemain();
  const isi = [
    ["Nama", "Nomor", "Posisi", "Gol", "Kartu kuning", "Kartu merah", "Hadir", "Sesi tercatat", "Persen hadir"],
    ...baris.map((p) => [
      p.nama,
      p.nomor,
      LABEL_POSISI[p.posisi],
      p.gol,
      p.kuning,
      p.merah,
      p.hadir,
      p.tercatat,
      `${persen(p.hadir, p.tercatat)}%`,
    ]),
  ]
    .map((r) => r.map(sel).join(","))
    .join("\r\n");

  return new Response(`\uFEFF${isi}\r\n`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="rekap-pemain-${hariIni()}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
