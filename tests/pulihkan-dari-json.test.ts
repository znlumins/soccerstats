import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import { promisify } from "node:util";
import { Pool } from "pg";

const jalankan = promisify(execFile);

const urlUji = process.env.TEST_DATABASE_URL;
const lewati = urlUji ? false : "TEST_DATABASE_URL tidak diisi";

/**
 * Tes memakai skema sendiri di database uji.
 *
 * Tes Postgres lain memakai skema public dan menjatuhkannya, jadi skema
 * terpisah membuat kedua berkas tes aman berjalan bersamaan.
 */
const SKEMA = "pulih";

/** URL database uji dengan search_path ke skema tes. */
function urlSkema(): string {
  const u = new URL(urlUji as string);
  u.searchParams.set("options", `-c search_path=${SKEMA}`);
  return u.toString();
}

/** Cadangan kecil: cukup untuk menguji id, relasi, dan tabel kosong. */
const CADANGAN: Record<string, Record<string, string | number | null>[]> = {
  club: [{ id: 1, nama: "Klub Uji", pelatih: "Pelatih Uji", kota: "Bogor" }],
  players: [
    { id: 1, nama: "Pemain Satu", nomor: 7, posisi: "gelandang", tanggal_lahir: "", telepon: "", catatan: "" },
    { id: 2, nama: "Pemain Dua", nomor: 9, posisi: "penyerang", tanggal_lahir: "", telepon: "", catatan: "" },
  ],
  events: [
    {
      id: 1,
      jenis: "pertandingan",
      tanggal: "2026-01-10",
      jam: "15:30",
      lokasi: "Lapangan Uji",
      lawan: "SSB Lawan",
      catatan: "",
      musim: "2026",
      skor_kita: 2,
      skor_lawan: 1,
    },
  ],
  attendance: [
    { event_id: 1, player_id: 1, status: "hadir" },
    { event_id: 1, player_id: 2, status: "izin" },
  ],
  goals: [{ id: 1, event_id: 1, player_id: 2, menit: 23 }],
  cards: [{ id: 1, event_id: 1, player_id: 1, warna: "kuning", menit: 41 }],
  news: [{ id: 1, judul: "Kabar Uji", isi: "Isi kabar uji.", tanggal: "2026-01-11" }],
  gallery: [],
  gallery_tags: [],
  meta: [{ kunci: "seed", nilai: "1" }],
  standings: [
    { id: 1, tim: "SSB Uji", jumlah_main: 1, menang: 1, seri: 0, kalah: 0, gol_masuk: 2, gol_bobol: 1 },
  ],
};

let pool: Pool | undefined;
let berkas = "";

before(async () => {
  if (!urlUji) return;

  const namaDb = new URL(urlUji).pathname.replace(/^\//, "");
  if (!namaDb.includes("test")) {
    throw new Error(`Database "${namaDb}" bukan database uji. Pakai nama yang memuat "test".`);
  }

  pool = new Pool({ connectionString: urlUji });
  await pool.query(`DROP SCHEMA IF EXISTS ${SKEMA} CASCADE; CREATE SCHEMA ${SKEMA}`);

  berkas = path.join(os.tmpdir(), `cadangan-uji-${process.pid}.json`);
  fs.writeFileSync(
    berkas,
    JSON.stringify({ dibuat: new Date().toISOString(), dialek: "postgres", tabel: CADANGAN }, null, 2),
  );
});

after(async () => {
  if (berkas) fs.rmSync(berkas, { force: true });
  await pool?.query(`DROP SCHEMA IF EXISTS ${SKEMA} CASCADE`);
  await pool?.end();
});

/** Jalankan skrip pemulihan sebagai proses terpisah, seperti pemakaian nyata. */
async function jalankanSkrip(
  envTambahan: Record<string, string> = {},
  berkasCadangan = berkas,
) {
  const env: NodeJS.ProcessEnv = { ...process.env, DATABASE_URL: urlSkema(), ...envTambahan };
  if (!("TIMPA" in envTambahan)) delete env.TIMPA;

  try {
    const hasil = await jalankan(
      process.execPath,
      ["--experimental-strip-types", "scripts/pulihkan-dari-json.ts", berkasCadangan],
      { cwd: process.cwd(), env },
    );
    return { kode: 0, keluaran: hasil.stdout + hasil.stderr };
  } catch (galat) {
    const g = galat as { code?: number; stdout?: string; stderr?: string };
    return { kode: g.code ?? 1, keluaran: (g.stdout ?? "") + (g.stderr ?? "") };
  }
}

test("memulihkan cadangan JSON ke database uji", { skip: lewati }, async () => {
  const hasil = await jalankanSkrip();
  assert.equal(hasil.kode, 0, hasil.keluaran);
  assert.match(hasil.keluaran, /Selesai: semua tabel cocok/);

  for (const [nama, baris] of Object.entries(CADANGAN)) {
    const h = await pool!.query(`SELECT COUNT(*)::int AS c FROM ${SKEMA}.${nama}`);
    assert.equal(h.rows[0].c, baris.length, `jumlah baris tabel ${nama}`);
  }
});

test("urutan id lanjut setelah pemulihan", { skip: lewati }, async () => {
  const pemain = await pool!.query(
    `INSERT INTO ${SKEMA}.players (nama, nomor, posisi) VALUES ('Pemain Baru', 99, 'penyerang') RETURNING id`,
  );
  assert.equal(pemain.rows[0].id, 3, "id pemain baru harus lanjut dari id terakhir");

  // Tabel yang kosong di cadangan tetap mulai dari id 1.
  const foto = await pool!.query(
    `INSERT INTO ${SKEMA}.gallery (berkas, tanggal) VALUES ('uji.jpg', '2026-01-12') RETURNING id`,
  );
  assert.equal(foto.rows[0].id, 1, "id foto pertama harus 1");
});

test("berhenti bila tabel tujuan sudah berisi", { skip: lewati }, async () => {
  const hasil = await jalankanSkrip();
  assert.notEqual(hasil.kode, 0, "skrip harus gagal tanpa TIMPA=1");
  assert.match(hasil.keluaran, /Tabel sudah berisi/);
});

test("TIMPA=1 menimpa isi tabel", { skip: lewati }, async () => {
  const hasil = await jalankanSkrip({ TIMPA: "1" });
  assert.equal(hasil.kode, 0, hasil.keluaran);

  const h = await pool!.query(`SELECT COUNT(*)::int AS c FROM ${SKEMA}.players`);
  assert.equal(h.rows[0].c, CADANGAN.players.length);
});

test("memberi peringatan bila satu tabel tidak ada di cadangan", { skip: lewati }, async () => {
  const sebagian = { ...CADANGAN };
  delete sebagian.standings;

  const berkasSebagian = path.join(os.tmpdir(), `cadangan-uji-sebagian-${process.pid}.json`);
  fs.writeFileSync(
    berkasSebagian,
    JSON.stringify({ dibuat: new Date().toISOString(), dialek: "postgres", tabel: sebagian }, null, 2),
  );

  try {
    const hasil = await jalankanSkrip({ TIMPA: "1" }, berkasSebagian);
    assert.equal(hasil.kode, 0, hasil.keluaran);
    assert.match(hasil.keluaran, /Peringatan: tabel ini tidak ada di berkas cadangan.*standings/);
    assert.match(hasil.keluaran, /LEWAT standings: cadangan=0 postgres=0/);

    const h = await pool!.query(`SELECT COUNT(*)::int AS c FROM ${SKEMA}.standings`);
    assert.equal(h.rows[0].c, 0, "tabel yang tidak ada di cadangan harus kosong");
  } finally {
    fs.rmSync(berkasSebagian, { force: true });
  }
});
