/**
 * Salin data dari SQLite (data/klub.db) ke Postgres.
 *
 * Jalankan sekali saat pindah dialek:
 *   DATABASE_URL=postgresql://postgres@127.0.0.1:5432/soccerstats \
 *   node --experimental-strip-types scripts/salin-ke-postgres.ts
 *
 * Id lama dipertahankan, jadi relasi antar tabel tetap sama. Tabel tujuan
 * dikosongkan dulu supaya skrip aman dijalankan ulang.
 */
import Database from "better-sqlite3";
import path from "node:path";
import { aksesPostgres } from "../lib/akses-db-postgres.ts";
import { SKEMA_POSTGRES, TABEL_POSTGRES } from "../lib/skema-postgres.ts";

/** Penanda parameter Postgres: 1 menjadi $1. */
function penanda(n: number): string {
  return "$" + n;
}

async function utama() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL belum diisi.");
  }

  const namaDb = new URL(url).pathname.replace(/^\//, "");
  if (namaDb.endsWith("_test")) {
    throw new Error(`"${namaDb}" adalah database uji. Isi DATABASE_URL ke database asli.`);
  }
  if (namaDb === "postgres" || namaDb === "") {
    throw new Error("Isi DATABASE_URL dengan database tujuan, bukan database bawaan.");
  }

  const berkas = process.env.SUMBER_DB || path.join(process.cwd(), "data", "klub.db");
  const sqlite = new Database(berkas, { readonly: true });
  const pg = aksesPostgres(url);

  console.log(`Sumber: ${berkas}`);
  console.log(`Tujuan: ${namaDb}`);

  await pg.eksekusi(SKEMA_POSTGRES);
  const daftarTabel = TABEL_POSTGRES.map((t) => t.nama).join(", ");
  await pg.eksekusi(`TRUNCATE ${daftarTabel} RESTART IDENTITY CASCADE`);

  const jumlah: Record<string, { sumber: number; tujuan: number }> = {};

  await pg.transaksi(async (tx) => {
    for (const t of TABEL_POSTGRES) {
      const baris = sqlite.prepare(`SELECT ${t.kolom.join(", ")} FROM ${t.nama}`).all() as Record<
        string,
        string | number | null
      >[];

      const penandaKolom = t.kolom.map((_, i) => penanda(i + 1)).join(", ");
      const sql = `INSERT INTO ${t.nama} (${t.kolom.join(", ")}) OVERRIDING SYSTEM VALUE VALUES (${penandaKolom})`;

      for (const r of baris) {
        await tx.jalankan(
          sql,
          t.kolom.map((k) => (r[k] ?? null) as string | number | null),
        );
      }

      if (t.identity) {
        await tx.eksekusi(
          // Tabel kosong: setval 1 dengan is_called=false, jadi id pertama tetap 1.
          `SELECT setval(pg_get_serial_sequence('${t.nama}', '${t.identity}'),
             COALESCE((SELECT MAX(${t.identity}) FROM ${t.nama}), 1),
             (SELECT COUNT(*) > 0 FROM ${t.nama}))`,
        );
      }

      jumlah[t.nama] = { sumber: baris.length, tujuan: 0 };
    }
  });

  for (const t of TABEL_POSTGRES) {
    const hasil = await pg.satu<{ c: number }>(`SELECT COUNT(*) AS c FROM ${t.nama}`);
    jumlah[t.nama].tujuan = hasil?.c ?? 0;
  }

  let beda = 0;
  for (const [nama, n] of Object.entries(jumlah)) {
    const cocok = n.sumber === n.tujuan;
    if (!cocok) beda++;
    console.log(`${cocok ? "OK  " : "BEDA"} ${nama}: sqlite=${n.sumber} postgres=${n.tujuan}`);
  }

  await pg.tutup();
  sqlite.close();

  if (beda > 0) {
    throw new Error(`${beda} tabel tidak cocok jumlah barisnya.`);
  }
  console.log("Selesai: semua tabel cocok.");
}

await utama();
