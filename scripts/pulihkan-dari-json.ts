/**
 * Pulihkan cadangan JSON (hasil /api/cadangan saat DB_DIALEK=postgres) ke
 * database Postgres yang masih kosong.
 *
 *   DATABASE_URL=postgresql://postgres@127.0.0.1:5432/soccerstats \
 *   node --experimental-strip-types scripts/pulihkan-dari-json.ts cadangan.json
 *
 * Id lama dipertahankan, jadi relasi antar tabel tetap sama. Skrip berhenti
 * kalau tabel tujuan sudah berisi; isi TIMPA=1 kalau memang mau menimpa.
 *
 * Berkas cadangan boleh juga disebut lewat env BERKAS_CADANGAN.
 */
import fs from "node:fs";
import { aksesPostgres } from "../lib/akses-db-postgres.ts";
import { SKEMA_POSTGRES } from "../lib/skema-postgres.ts";

type Baris = Record<string, string | number | null>;
type Cadangan = { dibuat?: string; dialek?: string; tabel?: Record<string, Baris[]> };

// Urutan penting: tabel induk lebih dulu supaya foreign key terpenuhi.
const TABEL: { nama: string; identity?: string }[] = [
  { nama: "club" },
  { nama: "players", identity: "id" },
  { nama: "events", identity: "id" },
  { nama: "attendance" },
  { nama: "goals", identity: "id" },
  { nama: "cards", identity: "id" },
  { nama: "news", identity: "id" },
  { nama: "gallery", identity: "id" },
  { nama: "gallery_tags" },
  { nama: "meta" },
  { nama: "standings", identity: "id" },
];

/** Penanda parameter Postgres: 1 menjadi $1. */
function penanda(n: number): string {
  return "$" + n;
}

/** Semua kolom yang muncul di baris cadangan, urut seperti di berkas. */
function kolomBaris(baris: Baris[]): string[] {
  const kolom: string[] = [];
  for (const r of baris) {
    for (const k of Object.keys(r)) {
      if (!kolom.includes(k)) kolom.push(k);
    }
  }
  return kolom;
}

async function utama() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL belum diisi.");
  }

  const namaDb = new URL(url).pathname.replace(/^\//, "");
  if (namaDb === "postgres" || namaDb === "") {
    throw new Error("Isi DATABASE_URL dengan database tujuan, bukan database bawaan.");
  }

  const berkas = process.argv[2] || process.env.BERKAS_CADANGAN;
  if (!berkas) {
    throw new Error("Sebutkan berkas cadangan: node --experimental-strip-types scripts/pulihkan-dari-json.ts cadangan.json");
  }
  if (!fs.existsSync(berkas)) {
    throw new Error(`Berkas cadangan tidak ada: ${berkas}`);
  }

  const cadangan = JSON.parse(fs.readFileSync(berkas, "utf8")) as Cadangan;
  if (cadangan.dialek !== "postgres" || !cadangan.tabel) {
    throw new Error("Berkas ini bukan cadangan JSON Postgres dari aplikasi.");
  }
  const tabelCadangan = cadangan.tabel;
  for (const [nama, baris] of Object.entries(tabelCadangan)) {
    if (!Array.isArray(baris)) {
      throw new Error(`Isi tabel "${nama}" di berkas cadangan bukan daftar baris.`);
    }
  }
  const hilang = TABEL.filter((t) => !(t.nama in tabelCadangan)).map((t) => t.nama);
  if (hilang.length > 0) {
    console.warn(
      `Peringatan: tabel ini tidak ada di berkas cadangan, jadi dibiarkan kosong: ${hilang.join(", ")}`,
    );
  }

  const pg = aksesPostgres(url);
  console.log(`Cadangan: ${berkas}`);
  console.log(`Tujuan: ${namaDb}`);

  await pg.eksekusi(SKEMA_POSTGRES);

  const sudahIsi: string[] = [];
  for (const t of TABEL) {
    const hasil = await pg.satu<{ c: number }>(`SELECT COUNT(*) AS c FROM ${t.nama}`);
    if ((hasil?.c ?? 0) > 0) sudahIsi.push(t.nama);
  }
  if (sudahIsi.length > 0 && process.env.TIMPA !== "1") {
    await pg.tutup();
    throw new Error(
      `Tabel sudah berisi: ${sudahIsi.join(", ")}. Isi TIMPA=1 kalau memang mau menimpa.`,
    );
  }

  const daftarTabel = TABEL.map((t) => t.nama).join(", ");
  await pg.eksekusi(`TRUNCATE ${daftarTabel} RESTART IDENTITY CASCADE`);

  const jumlah: Record<string, { cadangan: number; tujuan: number; ada: boolean }> = {};

  await pg.transaksi(async (tx) => {
    for (const t of TABEL) {
      const baris = tabelCadangan[t.nama] ?? [];
      const kolom = kolomBaris(baris);

      if (baris.length > 0) {
        const penandaKolom = kolom.map((_, i) => penanda(i + 1)).join(", ");
        const sql = `INSERT INTO ${t.nama} (${kolom.join(", ")}) OVERRIDING SYSTEM VALUE VALUES (${penandaKolom})`;
        for (const r of baris) {
          await tx.jalankan(
            sql,
            kolom.map((k) => r[k] ?? null),
          );
        }
      }

      if (t.identity) {
        await tx.eksekusi(
          // Tabel kosong: setval 1 dengan is_called=false, jadi id pertama tetap 1.
          `SELECT setval(pg_get_serial_sequence('${t.nama}', '${t.identity}'),
             COALESCE((SELECT MAX(${t.identity}) FROM ${t.nama}), 1),
             (SELECT COUNT(*) > 0 FROM ${t.nama}))`,
        );
      }

      jumlah[t.nama] = { cadangan: baris.length, tujuan: 0, ada: t.nama in tabelCadangan };
    }
  });

  for (const t of TABEL) {
    const hasil = await pg.satu<{ c: number }>(`SELECT COUNT(*) AS c FROM ${t.nama}`);
    jumlah[t.nama].tujuan = hasil?.c ?? 0;
  }

  let beda = 0;
  for (const [nama, n] of Object.entries(jumlah)) {
    const cocok = n.cadangan === n.tujuan;
    if (!cocok) beda++;
    const tanda = !n.ada ? "LEWAT" : cocok ? "OK  " : "BEDA";
    console.log(`${tanda} ${nama}: cadangan=${n.cadangan} postgres=${n.tujuan}`);
  }

  await pg.tutup();

  if (beda > 0) {
    throw new Error(`${beda} tabel tidak cocok jumlah barisnya.`);
  }
  console.log("Selesai: semua tabel cocok.");
}

await utama();
