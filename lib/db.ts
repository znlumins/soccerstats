import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { tanggalRelatif } from "./format.ts";

type DB = Database.Database;

const globalForDb = globalThis as unknown as { __klubDb?: DB };

const SKEMA = `
CREATE TABLE IF NOT EXISTS club (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  nama TEXT NOT NULL,
  pelatih TEXT NOT NULL,
  kota TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS players (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nama TEXT NOT NULL,
  nomor INTEGER NOT NULL,
  posisi TEXT NOT NULL,
  tanggal_lahir TEXT NOT NULL DEFAULT '',
  telepon TEXT NOT NULL DEFAULT '',
  catatan TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  jenis TEXT NOT NULL,
  tanggal TEXT NOT NULL,
  jam TEXT NOT NULL,
  lokasi TEXT NOT NULL,
  lawan TEXT NOT NULL DEFAULT '',
  catatan TEXT NOT NULL DEFAULT '',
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
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  player_id INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  menit INTEGER
);

CREATE TABLE IF NOT EXISTS cards (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  player_id INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  warna TEXT NOT NULL,
  menit INTEGER
);

CREATE TABLE IF NOT EXISTS news (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  judul TEXT NOT NULL,
  isi TEXT NOT NULL,
  tanggal TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS gallery (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  judul TEXT NOT NULL DEFAULT '',
  berkas TEXT NOT NULL,
  tanggal TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS meta (
  kunci TEXT PRIMARY KEY,
  nilai TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS standings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tim TEXT NOT NULL,
  jumlah_main INTEGER NOT NULL DEFAULT 0,
  menang INTEGER NOT NULL DEFAULT 0,
  seri INTEGER NOT NULL DEFAULT 0,
  kalah INTEGER NOT NULL DEFAULT 0,
  gol_masuk INTEGER NOT NULL DEFAULT 0,
  gol_bobol INTEGER NOT NULL DEFAULT 0
);
`;

export function getDb(): DB {
  if (process.env.DB_DIALEK === "postgres") {
    // Mode Postgres aktif. Kode harus lewat getAksesDb(), bukan getDb().
    throw new Error("Mode Postgres aktif: pakai getAksesDb() dari lib/akses-db.ts.");
  }
  if (globalForDb.__klubDb) return globalForDb.__klubDb;

  const berkasDb = process.env.DB_PATH || path.join(process.cwd(), "data", "klub.db");
  fs.mkdirSync(path.dirname(berkasDb), { recursive: true });
  const db = new Database(berkasDb);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(SKEMA);
  migrasi(db);
  seed(db);

  globalForDb.__klubDb = db;
  return db;
}

/** Tambah kolom baru pada database lama tanpa menghapus data. */
function migrasi(db: DB) {
  const kolom = (tabel: string) =>
    (db.prepare(`PRAGMA table_info(${tabel})`).all() as { name: string }[]).map((k) => k.name);

  if (!kolom("players").includes("catatan")) {
    db.exec("ALTER TABLE players ADD COLUMN catatan TEXT NOT NULL DEFAULT ''");
  }
  if (!kolom("events").includes("catatan")) {
    db.exec("ALTER TABLE events ADD COLUMN catatan TEXT NOT NULL DEFAULT ''");
  }
  if (!kolom("events").includes("musim")) {
    db.exec("ALTER TABLE events ADD COLUMN musim TEXT NOT NULL DEFAULT ''");
    db.exec("UPDATE events SET musim = substr(tanggal, 1, 4) WHERE musim = ''");
  }
  db.exec(
    `CREATE TABLE IF NOT EXISTS gallery_tags (
      gallery_id INTEGER NOT NULL REFERENCES gallery(id) ON DELETE CASCADE,
      player_id INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
      PRIMARY KEY (gallery_id, player_id)
    )`,
  );
}

export const CONTOH_PEMAIN: [string, number, string, string, string][] = [
  ["Rizky Pratama", 1, "kiper", "2004-03-12", "0812-3456-7801"],
  ["Bagas Saputra", 12, "kiper", "2006-08-04", "0813-2211-0044"],
  ["Doni Kurniawan", 4, "bek", "2005-01-27", "0857-1122-8890"],
  ["Fajar Nugroho", 5, "bek", "2004-11-09", "0812-7788-1123"],
  ["Ilham Ramadhan", 2, "bek", "2006-06-15", "0896-3344-7712"],
  ["Yoga Maulana", 3, "bek", "2005-09-21", "0815-2098-6654"],
  ["Ari Setiawan", 6, "tengah", "2004-05-30", "0817-8890-3321"],
  ["Bayu Firmansyah", 8, "tengah", "2005-02-18", "0812-9001-5566"],
  ["Reza Alfarizi", 10, "tengah", "2003-12-01", "0878-4455-2233"],
  ["Dimas Saputra", 7, "tengah", "2006-04-08", "0821-6677-9911"],
  ["Eko Prasetyo", 14, "tengah", "2005-07-19", "0838-2211-4477"],
  ["Rangga Aditya", 9, "penyerang", "2004-10-25", "0812-1133-6699"],
  ["Gilang Permana", 11, "penyerang", "2006-03-03", "0895-5544-1177"],
  ["Tegar Hidayat", 17, "penyerang", "2005-12-14", "0813-7788-2299"],
  ["Arif Rahman", 19, "penyerang", "2006-01-22", "0821-3300-8811"],
  ["Surya Wijaya", 23, "tengah", "2004-08-16", "0857-6611-3399"],
];

function seed(db: DB) {
  // Seed hanya sekali per database. Tanpa penanda ini, data contoh muncul lagi
  // setiap kali pengguna menghapus semua pemain, kabar, atau klasemen.
  const sudah = db.prepare("SELECT 1 FROM meta WHERE kunci = 'seed'").get();
  if (sudah) return;

  const hitung = (tabel: string) =>
    (db.prepare(`SELECT COUNT(*) AS c FROM ${tabel}`).get() as { c: number }).c;
  const adaData = hitung("players") + hitung("events") + hitung("news") + hitung("standings") > 0;

  // Database lama yang sudah berisi data cukup ditandai, tanpa menambah contoh baru.
  if (!adaData) {
    seedInti(db);
    seedKabar(db);
    seedKlasemen(db);
  }

  db.prepare("INSERT OR REPLACE INTO meta (kunci, nilai) VALUES ('seed', '1')").run();
}

function seedInti(db: DB) {
  const jalankan = db.transaction(() => {
    db.prepare(
      "INSERT OR IGNORE INTO club (id, nama, pelatih, kota) VALUES (1, ?, ?, ?)",
    ).run("SSB Surya Muda", "Andi Pratama", "Bogor");

    const tambahPemain = db.prepare(
      "INSERT INTO players (nama, nomor, posisi, tanggal_lahir, telepon) VALUES (?, ?, ?, ?, ?)",
    );
    const idPemain: number[] = [];
    for (const p of CONTOH_PEMAIN) {
      idPemain.push(Number(tambahPemain.run(...p).lastInsertRowid));
    }

    const tambahSesi = db.prepare(
      "INSERT INTO events (jenis, tanggal, jam, lokasi, lawan, skor_kita, skor_lawan) VALUES (?, ?, ?, ?, ?, ?, ?)",
    );

    // 3 sesi latihan: dua yang sudah lewat, satu yang akan datang
    const latihan1 = Number(
      tambahSesi.run("latihan", tanggalRelatif(-6), "16:00", "Lapangan Sempur, Bogor", "", null, null).lastInsertRowid,
    );
    const latihan2 = Number(
      tambahSesi.run("latihan", tanggalRelatif(-2), "16:00", "Lapangan Sempur, Bogor", "", null, null).lastInsertRowid,
    );
    tambahSesi.run("latihan", tanggalRelatif(2), "16:00", "Lapangan Sempur, Bogor", "", null, null);

    // 2 pertandingan: satu sudah selesai, satu akan datang
    const tanding1 = Number(
      tambahSesi.run("pertandingan", tanggalRelatif(-4), "15:30", "Lapangan Sempur, Bogor", "SSB Pelita Jaya", 2, 1)
        .lastInsertRowid,
    );
    tambahSesi.run("pertandingan", tanggalRelatif(7), "15:30", "Lapangan Cimahpar, Bogor", "SSB Bina Taruna", null, null);

    // Absensi untuk sesi yang sudah lewat
    const tambahAbsen = db.prepare(
      "INSERT OR REPLACE INTO attendance (event_id, player_id, status) VALUES (?, ?, ?)",
    );
    const sesiLewat = [latihan1, latihan2, tanding1];
    for (const eventId of sesiLewat) {
      idPemain.forEach((playerId, i) => {
        let status = "hadir";
        if (i % 7 === 3) status = "izin";
        else if (i % 9 === 5) status = "sakit";
        else if (i % 11 === 8) status = "tanpa_kabar";
        tambahAbsen.run(eventId, playerId, status);
      });
    }

    // Pencetak gol dan kartu pada pertandingan pertama
    const tambahGol = db.prepare("INSERT INTO goals (event_id, player_id, menit) VALUES (?, ?, ?)");
    tambahGol.run(tanding1, idPemain[11], 23);
    tambahGol.run(tanding1, idPemain[8], 67);

    const tambahKartu = db.prepare("INSERT INTO cards (event_id, player_id, warna, menit) VALUES (?, ?, ?, ?)");
    tambahKartu.run(tanding1, idPemain[3], "kuning", 41);
    tambahKartu.run(tanding1, idPemain[4], "kuning", 72);

  });

  jalankan();
}

function seedKabar(db: DB) {
  const tambah = db.prepare("INSERT INTO news (judul, isi, tanggal) VALUES (?, ?, ?)");
  tambah.run(
    "Latihan tambahan Jumat sore",
    "Latihan tambahan untuk semua pemain. Fokus pada umpan pendek dan penyelesaian akhir. Bawa botol minum sendiri.",
    tanggalRelatif(-1),
  );
  tambah.run(
    "Hasil laga: menang 2-1",
    "Tim menang 2-1 lewat gol Rangga Aditya dan Reza Alfarizi. Dua kartu kuning perlu jadi catatan untuk disiplin.",
    tanggalRelatif(-4),
  );
}

function seedKlasemen(db: DB) {
  const tambah = db.prepare(
    "INSERT INTO standings (tim, jumlah_main, menang, seri, kalah, gol_masuk, gol_bobol) VALUES (?, ?, ?, ?, ?, ?, ?)",
  );
  tambah.run("SSB Surya Muda", 1, 1, 0, 0, 2, 1);
  tambah.run("SSB Pelita Jaya", 1, 0, 0, 1, 1, 2);
  tambah.run("SSB Bina Taruna", 1, 1, 0, 0, 3, 0);
  tambah.run("SSB Cimahpar", 1, 0, 1, 0, 1, 1);
  tambah.run("SSB Tunas Bangsa", 1, 0, 1, 0, 1, 1);
  tambah.run("SSB Gajah Mada", 1, 0, 0, 1, 0, 3);
}
