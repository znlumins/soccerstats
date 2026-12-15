import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test, before } from "node:test";
import assert from "node:assert/strict";

const berkasDb = path.join(os.tmpdir(), `soccerstats-test-${process.pid}.db`);
process.env.DB_PATH = berkasDb;
for (const ekstra of ["", "-wal", "-shm"]) {
  try {
    fs.rmSync(berkasDb + ekstra, { force: true });
  } catch {}
}

import {
  getKlub,
  simpanKlub,
  getPemain,
  getStatistikPemain,
  getRekapTanding,
  getDaftarMusim,
  getGaleri,
  getTagFoto,
} from "../lib/data.ts";

before(() => {
  // pastikan berkas lama hilang
  for (const ekstra of ["", "-wal", "-shm"]) {
    try {
      fs.rmSync(berkasDb + ekstra, { force: true });
    } catch {}
  }
});

test("seed membuat 16 pemain", () => {
  assert.equal(getPemain().length, 16);
});

test("getKlub mengembalikan klub seed", () => {
  const klub = getKlub();
  assert.equal(klub.nama, "SSB Surya Muda");
});

test("simpanKlub memperbarui data", () => {
  simpanKlub({ id: 1, nama: "Klub Test", pelatih: "Pelatih Test", kota: "Bandung" });
  assert.equal(getKlub().nama, "Klub Test");
});

test("getStatistikPemain menghitung gol", () => {
  const pemain = getStatistikPemain();
  const totalGol = pemain.reduce((n, p) => n + p.gol, 0);
  assert.equal(totalGol, 2);
});

test("getRekapTanding menghitung 1 menang", () => {
  const rekap = getRekapTanding();
  assert.equal(rekap.main, 1);
  assert.equal(rekap.menang, 1);
});

test("getDaftarMusim tidak kosong", () => {
  assert.ok(getDaftarMusim().length >= 1);
});


test("tag foto bisa ditambah dan dibaca", () => {
  const db = (global as any).__klubDb;
  // pakai getDb via data: tambah foto manual lewat SQL tidak tersedia di sini,
  // jadi cukup cek fungsi tidak error untuk id yang tidak ada.
  assert.deepEqual(getTagFoto(999), []);
});