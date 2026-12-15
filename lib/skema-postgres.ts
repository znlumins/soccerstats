import type { AksesDb } from "./akses-db.ts";
import { CONTOH_PEMAIN } from "./db.ts";
import { tanggalRelatif } from "./format.ts";

/** Skema Postgres, padanan SKEMA di lib/db.ts. */
export const SKEMA_POSTGRES = `
CREATE TABLE IF NOT EXISTS club (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  nama TEXT NOT NULL,
  pelatih TEXT NOT NULL,
  kota TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS players (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nama TEXT NOT NULL,
  nomor INTEGER NOT NULL,
  posisi TEXT NOT NULL,
  tanggal_lahir TEXT NOT NULL DEFAULT '',
  telepon TEXT NOT NULL DEFAULT '',
  catatan TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS events (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  jenis TEXT NOT NULL,
  tanggal TEXT NOT NULL,
  jam TEXT NOT NULL,
  lokasi TEXT NOT NULL,
  lawan TEXT NOT NULL DEFAULT '',
  catatan TEXT NOT NULL DEFAULT '',
  musim TEXT NOT NULL DEFAULT '',
  skor_kita INTEGER,
  skor_lawan INTEGER
);

CREATE TABLE IF NOT EXISTS attendance (
  event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  player_id INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  PRIMARY KEY (event_id, player_id)
);

CREATE TABLE IF NOT EXISTS goals (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  player_id INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  menit INTEGER
);

CREATE TABLE IF NOT EXISTS cards (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  player_id INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  warna TEXT NOT NULL,
  menit INTEGER
);

CREATE TABLE IF NOT EXISTS news (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  judul TEXT NOT NULL,
  isi TEXT NOT NULL,
  tanggal TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS gallery (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  judul TEXT NOT NULL DEFAULT '',
  berkas TEXT NOT NULL,
  tanggal TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS gallery_tags (
  gallery_id INTEGER NOT NULL REFERENCES gallery(id) ON DELETE CASCADE,
  player_id INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  PRIMARY KEY (gallery_id, player_id)
);

CREATE TABLE IF NOT EXISTS meta (
  kunci TEXT PRIMARY KEY,
  nilai TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS standings (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tim TEXT NOT NULL,
  jumlah_main INTEGER NOT NULL DEFAULT 0,
  menang INTEGER NOT NULL DEFAULT 0,
  seri INTEGER NOT NULL DEFAULT 0,
  kalah INTEGER NOT NULL DEFAULT 0,
  gol_masuk INTEGER NOT NULL DEFAULT 0,
  gol_bobol INTEGER NOT NULL DEFAULT 0
);
`;

/**
 * Daftar tabel Postgres, urut dari induk ke anak supaya foreign key terpenuhi.
 *
 * Satu sumber untuk route cadangan, skrip salin, dan skrip pemulihan, jadi
 * urutan tabel tidak bisa berbeda antar pemakai.
 */
export type TabelPostgres = {
  nama: string;
  kolom: string[];
  /** Kolom id yang memakai identity, perlu setval setelah salin. */
  identity?: string;
};

export const TABEL_POSTGRES: TabelPostgres[] = [
  { nama: "club", kolom: ["id", "nama", "pelatih", "kota"] },
  { nama: "players", kolom: ["id", "nama", "nomor", "posisi", "tanggal_lahir", "telepon", "catatan"], identity: "id" },
  {
    nama: "events",
    kolom: ["id", "jenis", "tanggal", "jam", "lokasi", "lawan", "catatan", "musim", "skor_kita", "skor_lawan"],
    identity: "id",
  },
  { nama: "attendance", kolom: ["event_id", "player_id", "status"] },
  { nama: "goals", kolom: ["id", "event_id", "player_id", "menit"], identity: "id" },
  { nama: "cards", kolom: ["id", "event_id", "player_id", "warna", "menit"], identity: "id" },
  { nama: "news", kolom: ["id", "judul", "isi", "tanggal"], identity: "id" },
  { nama: "gallery", kolom: ["id", "judul", "berkas", "tanggal"], identity: "id" },
  { nama: "gallery_tags", kolom: ["gallery_id", "player_id"] },
  { nama: "meta", kolom: ["kunci", "nilai"] },
  {
    nama: "standings",
    kolom: ["id", "tim", "jumlah_main", "menang", "seri", "kalah", "gol_masuk", "gol_bobol"],
    identity: "id",
  },
];

async function idBaru(db: AksesDb, sql: string, params: (string | number | null)[]): Promise<number> {
  const hasil = await db.jalankan(sql, params);
  return hasil.id ?? 0;
}

/**
 * Siapkan skema Postgres dan isi data contoh, padanan seed() di lib/db.ts.
 *
 * Seed hanya dijalankan sekali, sama seperti versi SQLite.
 */
export async function siapkanPostgres(db: AksesDb): Promise<void> {
  await db.eksekusi(SKEMA_POSTGRES);

  const sudah = await db.satu<{ x: number }>("SELECT 1 AS x FROM meta WHERE kunci = 'seed'");
  if (sudah) return;

  await db.transaksi(async (tx) => {
    await tx.jalankan(
      `INSERT INTO club (id, nama, pelatih, kota) VALUES (1, $1, $2, $3)
       ON CONFLICT (id) DO NOTHING`,
      ["SSB Surya Muda", "Andi Pratama", "Bogor"],
    );

    const idPemain: number[] = [];
    for (const p of CONTOH_PEMAIN) {
      idPemain.push(
        await idBaru(
          tx,
          "INSERT INTO players (nama, nomor, posisi, tanggal_lahir, telepon) VALUES ($1, $2, $3, $4, $5) RETURNING id",
          [...p],
        ),
      );
    }

    const tambahSesi = (
      jenis: string,
      tanggal: string,
      jam: string,
      lokasi: string,
      lawan: string,
      skorKita: number | null,
      skorLawan: number | null,
    ) =>
      idBaru(
        tx,
        `INSERT INTO events (jenis, tanggal, jam, lokasi, lawan, skor_kita, skor_lawan, musim)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
        [jenis, tanggal, jam, lokasi, lawan, skorKita, skorLawan, tanggal.slice(0, 4)],
      );

    const latihan1 = await tambahSesi("latihan", tanggalRelatif(-6), "16:00", "Lapangan Sempur, Bogor", "", null, null);
    const latihan2 = await tambahSesi("latihan", tanggalRelatif(-2), "16:00", "Lapangan Sempur, Bogor", "", null, null);
    await tambahSesi("latihan", tanggalRelatif(2), "16:00", "Lapangan Sempur, Bogor", "", null, null);
    const tanding1 = await tambahSesi(
      "pertandingan",
      tanggalRelatif(-4),
      "15:30",
      "Lapangan Sempur, Bogor",
      "SSB Pelita Jaya",
      2,
      1,
    );
    await tambahSesi(
      "pertandingan",
      tanggalRelatif(7),
      "15:30",
      "Lapangan Cimahpar, Bogor",
      "SSB Bina Taruna",
      null,
      null,
    );

    for (const eventId of [latihan1, latihan2, tanding1]) {
      for (const [i, playerId] of idPemain.entries()) {
        let status = "hadir";
        if (i % 7 === 3) status = "izin";
        else if (i % 9 === 5) status = "sakit";
        else if (i % 11 === 8) status = "tanpa_kabar";
        await tx.jalankan(
          `INSERT INTO attendance (event_id, player_id, status) VALUES ($1, $2, $3)
           ON CONFLICT (event_id, player_id) DO UPDATE SET status = excluded.status`,
          [eventId, playerId, status],
        );
      }
    }

    await tx.jalankan("INSERT INTO goals (event_id, player_id, menit) VALUES ($1, $2, $3)", [
      tanding1,
      idPemain[11],
      23,
    ]);
    await tx.jalankan("INSERT INTO goals (event_id, player_id, menit) VALUES ($1, $2, $3)", [
      tanding1,
      idPemain[8],
      67,
    ]);

    await tx.jalankan("INSERT INTO cards (event_id, player_id, warna, menit) VALUES ($1, $2, $3, $4)", [
      tanding1,
      idPemain[3],
      "kuning",
      41,
    ]);
    await tx.jalankan("INSERT INTO cards (event_id, player_id, warna, menit) VALUES ($1, $2, $3, $4)", [
      tanding1,
      idPemain[4],
      "kuning",
      72,
    ]);

    await tx.jalankan("INSERT INTO news (judul, isi, tanggal) VALUES ($1, $2, $3)", [
      "Latihan tambahan Jumat sore",
      "Latihan tambahan untuk semua pemain. Fokus pada umpan pendek dan penyelesaian akhir. Bawa botol minum sendiri.",
      tanggalRelatif(-1),
    ]);
    await tx.jalankan("INSERT INTO news (judul, isi, tanggal) VALUES ($1, $2, $3)", [
      "Hasil laga: menang 2-1",
      "Tim menang 2-1 lewat gol Rangga Aditya dan Reza Alfarizi. Dua kartu kuning perlu jadi catatan untuk disiplin.",
      tanggalRelatif(-4),
    ]);

    const klasemen: [string, number, number, number, number, number, number][] = [
      ["SSB Surya Muda", 1, 1, 0, 0, 2, 1],
      ["SSB Pelita Jaya", 1, 0, 0, 1, 1, 2],
      ["SSB Bina Taruna", 1, 1, 0, 0, 3, 0],
      ["SSB Cimahpar", 1, 0, 1, 0, 1, 1],
      ["SSB Tunas Bangsa", 1, 0, 1, 0, 1, 1],
      ["SSB Gajah Mada", 1, 0, 0, 1, 0, 3],
    ];
    for (const baris of klasemen) {
      await tx.jalankan(
        `INSERT INTO standings (tim, jumlah_main, menang, seri, kalah, gol_masuk, gol_bobol)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [...baris],
      );
    }
  });

  await db.jalankan(
    `INSERT INTO meta (kunci, nilai) VALUES ('seed', '1')
     ON CONFLICT (kunci) DO UPDATE SET nilai = excluded.nilai`,
  );
}
