import { LABEL_JENIS, type Gol, type Kabar, type Kartu, type Klub, type Sesi } from "./data.ts";
import { formatJam, formatTanggal } from "./format.ts";

/** Teks ajakan sesi untuk dibagikan ke WhatsApp. */
export function teksSesi(sesi: Sesi, klub: Klub): string {
  const baris = [
    `${LABEL_JENIS[sesi.jenis]} ${klub.nama}`,
    formatTanggal(sesi.tanggal),
    `Pukul ${formatJam(sesi.jam)}`,
    `Lokasi: ${sesi.lokasi}`,
  ];
  if (sesi.jenis === "pertandingan") {
    baris.push(`Lawan: ${sesi.lawan || "belum ditentukan"}`);
  }
  if (sesi.catatan) baris.push(`Catatan: ${sesi.catatan}`);
  return baris.join("\n");
}

/** Teks rekap hasil pertandingan. */
export function teksRekapTanding(laga: Sesi, klub: Klub, gol: Gol[], kartu: Kartu[]): string {
  const skor =
    laga.skor_kita !== null && laga.skor_lawan !== null
      ? `${laga.skor_kita}–${laga.skor_lawan}`
      : "belum ada skor";
  const baris = [
    `Rekap ${klub.nama} vs ${laga.lawan || "lawan"}`,
    `${formatTanggal(laga.tanggal)} · ${formatJam(laga.jam)}`,
    `Skor akhir: ${skor}`,
  ];

  baris.push("", "Pencetak gol:");
  if (gol.length === 0) baris.push("- belum ada");
  for (const g of gol) baris.push(`- ${g.nama}${g.menit ? ` (${g.menit}')` : ""}`);

  if (kartu.length > 0) {
    baris.push("", "Kartu:");
    for (const k of kartu) {
      baris.push(`- ${k.nama}: ${k.warna}${k.menit ? ` (${k.menit}')` : ""}`);
    }
  }

  if (laga.catatan) baris.push("", `Catatan: ${laga.catatan}`);
  return baris.join("\n");
}

/** Teks pengumuman untuk dibagikan ke WhatsApp. */
export function teksKabar(kabar: Kabar, klub: Klub): string {
  return `${kabar.judul}\n${formatTanggal(kabar.tanggal)}\n\n${kabar.isi}\n\n— ${klub.nama}`;
}
