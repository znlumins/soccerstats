import { after, before } from "node:test";
import type { AksesDb } from "../lib/akses-db.ts";
import { daftarTesData } from "./bantuan/uji-data.ts";

const url = process.env.TEST_DATABASE_URL;
const lewati = url ? false : "TEST_DATABASE_URL tidak diisi";

// Arahkan lapisan data ke Postgres untuk berkas tes ini.
process.env.DB_DIALEK = "postgres";
process.env.DATABASE_URL = url ?? "";

let db: AksesDb | undefined;

before(async () => {
  if (!url) return;

  const namaDb = new URL(url).pathname.replace(/^\//, "");
  if (!namaDb.includes("test")) {
    throw new Error(`Database "${namaDb}" bukan database uji. Pakai nama yang memuat "test".`);
  }

  const { aksesPostgres } = await import("../lib/akses-db-postgres.ts");
  const { siapkanPostgres } = await import("../lib/skema-postgres.ts");

  db = aksesPostgres(url);
  // Mulai dari kosong supaya hasil tes tidak bergantung pada jalannya tes sebelumnya.
  await db.eksekusi("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
  await siapkanPostgres(db);
});

after(async () => {
  await db?.tutup();
});

daftarTesData(lewati);
