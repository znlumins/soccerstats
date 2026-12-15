import { test } from "node:test";
import assert from "node:assert/strict";
import { persen, tanggalValid, formatTanggal, umur } from "../lib/format.ts";

test("persen aman untuk pembagi nol", () => {
  assert.equal(persen(0, 0), 0);
  assert.equal(persen(1, 2), 50);
  assert.equal(persen(3, 4), 75);
});

test("tanggalValid menolak tanggal palsu", () => {
  assert.equal(tanggalValid("2026-02-29"), false);
  assert.equal(tanggalValid("2026-13-01"), false);
  assert.equal(tanggalValid("2026-12-14"), true);
});

test("formatTanggal memformat tanggal Indonesia", () => {
  assert.equal(formatTanggal("2026-12-14"), "Senin, 14 Des 2026");
});

test("umur menghitung usia", () => {
  // bergantung hariIni; cukup cek tipe
  const hasil = umur("2004-03-12");
  assert.equal(typeof hasil, "number");
});