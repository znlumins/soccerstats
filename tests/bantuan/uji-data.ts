import { test } from "node:test";
import assert from "node:assert/strict";
import {
  getKlub,
  simpanKlub,
  getPemain,
  getStatistikPemain,
  getRekapTanding,
  getDaftarMusim,
  getGaleri,
  getTagFoto,
} from "../../lib/data.ts";

/**
 * Tes data yang sama untuk SQLite dan Postgres.
 *
 * Database harus sudah berisi data seed sebelum fungsi ini dipanggil.
 */
export function daftarTesData(lewati: string | false = false): void {
  test("seed membuat 16 pemain", { skip: lewati }, async () => {
    assert.equal((await getPemain()).length, 16);
  });

  test("getKlub mengembalikan klub seed", { skip: lewati }, async () => {
    const klub = await getKlub();
    assert.equal(klub.nama, "SSB Surya Muda");
  });

  test("simpanKlub memperbarui data", { skip: lewati }, async () => {
    await simpanKlub({ id: 1, nama: "Klub Test", pelatih: "Pelatih Test", kota: "Bandung" });
    assert.equal((await getKlub()).nama, "Klub Test");
  });

  test("getStatistikPemain menghitung gol", { skip: lewati }, async () => {
    const pemain = await getStatistikPemain();
    const totalGol = pemain.reduce((n, p) => n + p.gol, 0);
    assert.equal(totalGol, 2);
  });

  test("getRekapTanding menghitung 1 menang", { skip: lewati }, async () => {
    const rekap = await getRekapTanding();
    assert.equal(rekap.main, 1);
    assert.equal(rekap.menang, 1);
  });

  test("getDaftarMusim tidak kosong", { skip: lewati }, async () => {
    assert.ok((await getDaftarMusim()).length >= 1);
  });

  test("tag foto bisa dibaca", { skip: lewati }, async () => {
    assert.deepEqual(await getTagFoto(999), []);
  });

  test("getGaleri mengembalikan daftar", { skip: lewati }, async () => {
    assert.ok(Array.isArray(await getGaleri()));
  });
}
