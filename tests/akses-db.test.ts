import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import assert from "node:assert/strict";

const berkasDb = path.join(os.tmpdir(), `soccerstats-akses-${process.pid}.db`);
process.env.DB_PATH = berkasDb;
for (const ekstra of ["", "-wal", "-shm"]) {
  try {
    fs.rmSync(berkasDb + ekstra, { force: true });
  } catch {}
}

import { getAksesDb, aksesSqlite, kePenandaSqlite } from "../lib/akses-db.ts";
import { aksesPostgres } from "../lib/akses-db-postgres.ts";

test("adapter SQLite aktif dan menghitung", () => {
  const db = getAksesDb();
  assert.equal(db.dialek, "sqlite");
  const baris = db.satu<{ n: number }>("SELECT COUNT(*) AS n FROM players");
  assert.equal(baris?.n, 16);
});

test("jalankan mengembalikan id dan jumlah baris", () => {
  const db = getAksesDb();
  db.eksekusi("CREATE TABLE IF NOT EXISTS coba_akses (id INTEGER PRIMARY KEY AUTOINCREMENT, isi TEXT)");
  const baru = db.jalankan("INSERT INTO coba_akses (isi) VALUES (?)", ["pertama"]);
  assert.ok(baru instanceof Object && !(baru instanceof Promise));
  assert.equal((baru as { perubahan: number }).perubahan, 1);
  assert.equal((baru as { id: number | null }).id, 1);

  const semua = db.semua<{ isi: string }>("SELECT isi FROM coba_akses");
  assert.deepEqual(semua, [{ isi: "pertama" }]);
  db.eksekusi("DROP TABLE coba_akses");
});

test("transaksi SQLite dibatalkan bila ada galat", () => {
  const db = aksesSqlite();
  db.eksekusi("CREATE TABLE IF NOT EXISTS coba_transaksi (isi TEXT)");
  assert.throws(() =>
    db.transaksi(() => {
      db.jalankan("INSERT INTO coba_transaksi (isi) VALUES (?)", ["batal"]);
      throw new Error("gagal");
    }),
  );
  assert.deepEqual(db.semua("SELECT * FROM coba_transaksi"), []);
  db.eksekusi("DROP TABLE coba_transaksi");
});

test(
  "adapter Postgres",
  { skip: process.env.TEST_DATABASE_URL ? false : "TEST_DATABASE_URL tidak diisi" },
  async () => {
    const db = aksesPostgres(process.env.TEST_DATABASE_URL);
    const hasil = await db.satu<{ n: number }>("SELECT 1 AS n");
    assert.equal(hasil?.n, 1);
    await db.tutup();

    // Setelah ditutup, adapter baru harus membuat pool baru, bukan pool mati.
    const dbLagi = aksesPostgres(process.env.TEST_DATABASE_URL);
    try {
      const lagi = await dbLagi.satu<{ n: number }>("SELECT 2 AS n");
      assert.equal(lagi?.n, 2);
    } finally {
      await dbLagi.tutup();
    }
  },
);

test("kePenandaSqlite mengulang parameter yang sama", () => {
  assert.deepEqual(kePenandaSqlite("WHERE nomor = $1 OR id = $1", [7]), [
    "WHERE nomor = ? OR id = ?",
    [7, 7],
  ]);
});

test("kePenandaSqlite mengikuti urutan penanda", () => {
  assert.deepEqual(kePenandaSqlite("WHERE a = $2 AND b = $1", ["satu", "dua"]), [
    "WHERE a = ? AND b = ?",
    ["dua", "satu"],
  ]);
});

test("kePenandaSqlite membiarkan query tanpa penanda", () => {
  assert.deepEqual(kePenandaSqlite("SELECT * FROM players", []), ["SELECT * FROM players", []]);
});
