import { test } from "node:test";
import assert from "node:assert/strict";
import { teksSesi, teksRekapTanding, teksKabar } from "../lib/bagikan.ts";
import type { Klub, Sesi } from "../lib/data.ts";

const klub: Klub = { id: 1, nama: "SSB Surya Muda", pelatih: "Andi", kota: "Bogor" };

test("teksSesi memuat tanggal, jam, lokasi, lawan", () => {
  const sesi: Sesi = {
    id: 1,
    jenis: "pertandingan",
    tanggal: "2026-12-14",
    jam: "15:30",
    lokasi: "Lapangan Sempur",
    lawan: "SSB Pelita Jaya",
    catatan: "bawa rompi",
    skor_kita: null,
    skor_lawan: null,
    musim: "2026",
  };
  const teks = teksSesi(sesi, klub);
  assert.match(teks, /SSB Surya Muda/);
  assert.match(teks, /Lapangan Sempur/);
  assert.match(teks, /SSB Pelita Jaya/);
  assert.match(teks, /bawa rompi/);
});

test("teksRekapTanding memuat skor dan pencetak gol", () => {
  const sesi: Sesi = {
    id: 1,
    jenis: "pertandingan",
    tanggal: "2026-12-14",
    jam: "15:30",
    lokasi: "Lapangan Sempur",
    lawan: "SSB Pelita Jaya",
    catatan: "",
    skor_kita: 2,
    skor_lawan: 1,
    musim: "2026",
  };
  const teks = teksRekapTanding(sesi, klub, [{ id: 1, player_id: 1, nama: "Rangga", menit: 23 }], []);
  assert.match(teks, /2–1/);
  assert.match(teks, /Rangga \(23'\)/);
});

test("teksKabar memuat judul dan isi", () => {
  const teks = teksKabar({ id: 1, judul: "Latihan", isi: "Fokus umpan", tanggal: "2026-12-14" }, klub);
  assert.match(teks, /Latihan/);
  assert.match(teks, /Fokus umpan/);
});