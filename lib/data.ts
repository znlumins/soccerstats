import { getDb } from "./db.ts";
import { hariIni } from "./format.ts";

export type Posisi = "kiper" | "bek" | "tengah" | "penyerang";

export const LABEL_POSISI: Record<Posisi, string> = {
  kiper: "Kiper",
  bek: "Bek",
  tengah: "Tengah",
  penyerang: "Penyerang",
};

export const DAFTAR_POSISI: Posisi[] = ["kiper", "bek", "tengah", "penyerang"];

export type JenisSesi = "latihan" | "pertandingan";

export const LABEL_JENIS: Record<JenisSesi, string> = {
  latihan: "Latihan",
  pertandingan: "Pertandingan",
};

export type StatusHadir = "hadir" | "izin" | "sakit" | "tanpa_kabar";

export const LABEL_STATUS: Record<StatusHadir, string> = {
  hadir: "Hadir",
  izin: "Izin",
  sakit: "Sakit",
  tanpa_kabar: "Tanpa kabar",
};

export const DAFTAR_STATUS: StatusHadir[] = ["hadir", "izin", "sakit", "tanpa_kabar"];

export type Klub = { id: number; nama: string; pelatih: string; kota: string };

export type Pemain = {
  id: number;
  nama: string;
  nomor: number;
  posisi: Posisi;
  tanggal_lahir: string;
  telepon: string;
  catatan: string;
};

export type Sesi = {
  id: number;
  jenis: JenisSesi;
  tanggal: string;
  jam: string;
  lokasi: string;
  lawan: string;
  catatan: string;
  skor_kita: number | null;
  skor_lawan: number | null;
  musim: string;
};

export type SesiRingkas = Sesi & { tercatat: number; hadir: number };

export type Gol = { id: number; player_id: number; nama: string; menit: number | null };

export type Kartu = {
  id: number;
  player_id: number;
  nama: string;
  warna: "kuning" | "merah";
  menit: number | null;
};

export type RekapKehadiran = {
  sesi: number;
  hadir: number;
  izin: number;
  sakit: number;
  tanpaKabar: number;
  total: number;
};

export type Kabar = { id: number; judul: string; isi: string; tanggal: string };

export type Foto = { id: number; judul: string; berkas: string; tanggal: string };


export type BarisKlasemen = {
  id: number;
  tim: string;
  jumlah_main: number;
  menang: number;
  seri: number;
  kalah: number;
  gol_masuk: number;
  gol_bobol: number;
};

export type StatistikPemain = {
  id: number;
  nama: string;
  nomor: number;
  posisi: Posisi;
  gol: number;
  kuning: number;
  merah: number;
  hadir: number;
  tercatat: number;
};

export type RekapPemain = {
  id: number;
  nama: string;
  nomor: number;
  posisi: Posisi;
  hadir: number;
  tercatat: number;
};

export type RekapTanding = {
  main: number;
  menang: number;
  seri: number;
  kalah: number;
  selisih: number;
};

export function getKlub(): Klub {
  const db = getDb();
  const klub = db.prepare("SELECT * FROM club WHERE id = 1").get() as Klub | undefined;
  return klub ?? { id: 1, nama: "Klub Saya", pelatih: "-", kota: "-" };
}

export function getPemain(): Pemain[] {
  const db = getDb();
  return db.prepare("SELECT * FROM players ORDER BY nomor ASC, nama ASC").all() as Pemain[];
}

export function getSatuPemain(id: number): Pemain | undefined {
  const db = getDb();
  return db.prepare("SELECT * FROM players WHERE id = ?").get(id) as Pemain | undefined;
}

export function getSatuSesi(id: number): Sesi | undefined {
  const db = getDb();
  return db
    .prepare("SELECT *, COALESCE(NULLIF(musim, ''), substr(tanggal, 1, 4)) AS musim FROM events WHERE id = ?")
    .get(id) as Sesi | undefined;
}

export function getDaftarMusim(): string[] {
  const db = getDb();
  const rows = db
    .prepare(
      "SELECT DISTINCT COALESCE(NULLIF(musim, ''), substr(tanggal, 1, 4)) AS musim FROM events ORDER BY musim DESC",
    )
    .all() as { musim: string }[];
  return rows.map((r) => r.musim).filter(Boolean);
}

export function getSesiRingkas(): SesiRingkas[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT e.*, COALESCE(NULLIF(e.musim, ''), substr(e.tanggal, 1, 4)) AS musim,
        (SELECT COUNT(*) FROM attendance a WHERE a.event_id = e.id) AS tercatat,
        (SELECT COUNT(*) FROM attendance a WHERE a.event_id = e.id AND a.status = 'hadir') AS hadir
       FROM events e
       ORDER BY e.tanggal DESC, e.jam DESC`,
    )
    .all() as SesiRingkas[];
}

export function getSesiBerikutnya(): Sesi | undefined {
  const db = getDb();
  return db
    .prepare("SELECT * FROM events WHERE tanggal >= ? ORDER BY tanggal ASC, jam ASC LIMIT 1")
    .get(hariIni()) as Sesi | undefined;
}

export function getPertandingan(): Sesi[] {
  const db = getDb();
  return db
    .prepare(
      "SELECT *, COALESCE(NULLIF(musim, ''), substr(tanggal, 1, 4)) AS musim FROM events WHERE jenis = 'pertandingan' ORDER BY tanggal DESC, jam DESC",
    )
    .all() as Sesi[];
}

export function getPertandinganTerakhir(): Sesi | undefined {
  const db = getDb();
  return db
    .prepare(
      `SELECT * FROM events
       WHERE jenis = 'pertandingan' AND skor_kita IS NOT NULL AND skor_lawan IS NOT NULL
       ORDER BY tanggal DESC, jam DESC LIMIT 1`,
    )
    .get() as Sesi | undefined;
}

export function getRekapTanding(): RekapTanding {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT
        COUNT(*) AS main,
        COALESCE(SUM(CASE WHEN skor_kita > skor_lawan THEN 1 ELSE 0 END), 0) AS menang,
        COALESCE(SUM(CASE WHEN skor_kita = skor_lawan THEN 1 ELSE 0 END), 0) AS seri,
        COALESCE(SUM(CASE WHEN skor_kita < skor_lawan THEN 1 ELSE 0 END), 0) AS kalah,
        COALESCE(SUM(skor_kita - skor_lawan), 0) AS selisih
       FROM events
       WHERE jenis = 'pertandingan' AND skor_kita IS NOT NULL AND skor_lawan IS NOT NULL`,
    )
    .get() as RekapTanding;
  return row;
}

export function getGol(eventId: number): Gol[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT g.id, g.player_id, p.nama, g.menit
       FROM goals g JOIN players p ON p.id = g.player_id
       JOIN events e ON e.id = g.event_id AND e.jenis = 'pertandingan'
       WHERE g.event_id = ?
       ORDER BY COALESCE(g.menit, 999) ASC, g.id ASC`,
    )
    .all(eventId) as Gol[];
}

export function getKartu(eventId: number): Kartu[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT c.id, c.player_id, p.nama, c.warna, c.menit
       FROM cards c JOIN players p ON p.id = c.player_id
       JOIN events e ON e.id = c.event_id AND e.jenis = 'pertandingan'
       WHERE c.event_id = ?
       ORDER BY COALESCE(c.menit, 999) ASC, c.id ASC`,
    )
    .all(eventId) as Kartu[];
}

export function getAbsensi(eventId: number): Record<number, StatusHadir> {
  const db = getDb();
  const rows = db
    .prepare("SELECT player_id, status FROM attendance WHERE event_id = ?")
    .all(eventId) as { player_id: number; status: StatusHadir }[];
  const hasil: Record<number, StatusHadir> = {};
  for (const r of rows) hasil[r.player_id] = r.status;
  return hasil;
}

export function getRekapKehadiran(): RekapKehadiran {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT
        COUNT(DISTINCT event_id) AS sesi,
        COUNT(*) AS total,
        COALESCE(SUM(CASE WHEN status = 'hadir' THEN 1 ELSE 0 END), 0) AS hadir,
        COALESCE(SUM(CASE WHEN status = 'izin' THEN 1 ELSE 0 END), 0) AS izin,
        COALESCE(SUM(CASE WHEN status = 'sakit' THEN 1 ELSE 0 END), 0) AS sakit,
        COALESCE(SUM(CASE WHEN status = 'tanpa_kabar' THEN 1 ELSE 0 END), 0) AS tanpaKabar
       FROM attendance`,
    )
    .get() as RekapKehadiran;
  return row;
}

export function getKabar(batas = 50): Kabar[] {
  const db = getDb();
  return db
    .prepare("SELECT * FROM news ORDER BY tanggal DESC, id DESC LIMIT ?")
    .all(batas) as Kabar[];
}

export function getJumlahKabar(): number {
  const db = getDb();
  return (db.prepare("SELECT COUNT(*) AS c FROM news").get() as { c: number }).c;
}

export function getGaleri(): Foto[] {
  const db = getDb();
  return db.prepare("SELECT * FROM gallery ORDER BY id DESC").all() as Foto[];
}

export function getTagFoto(galleryId: number): { player_id: number; nama: string }[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT t.player_id, p.nama FROM gallery_tags t JOIN players p ON p.id = t.player_id WHERE t.gallery_id = ? ORDER BY p.nama`,
    )
    .all(galleryId) as { player_id: number; nama: string }[];
}

export function getKlasemen(): BarisKlasemen[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT * FROM standings
       ORDER BY (menang * 3 + seri) DESC, (gol_masuk - gol_bobol) DESC, gol_masuk DESC, tim ASC`,
    )
    .all() as BarisKlasemen[];
}

export function getSatuKlasemen(id: number): BarisKlasemen | undefined {
  const db = getDb();
  return db.prepare("SELECT * FROM standings WHERE id = ?").get(id) as BarisKlasemen | undefined;
}

export function getStatistikPemain(): StatistikPemain[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT p.id, p.nama, p.nomor, p.posisi,
        (SELECT COUNT(*) FROM goals g JOIN events e ON e.id = g.event_id
          WHERE g.player_id = p.id AND e.jenis = 'pertandingan') AS gol,
        (SELECT COUNT(*) FROM cards c JOIN events e ON e.id = c.event_id
          WHERE c.player_id = p.id AND e.jenis = 'pertandingan' AND c.warna = 'kuning') AS kuning,
        (SELECT COUNT(*) FROM cards c JOIN events e ON e.id = c.event_id
          WHERE c.player_id = p.id AND e.jenis = 'pertandingan' AND c.warna = 'merah') AS merah,
        (SELECT COUNT(*) FROM attendance a WHERE a.player_id = p.id AND a.status = 'hadir') AS hadir,
        (SELECT COUNT(*) FROM attendance a WHERE a.player_id = p.id) AS tercatat
       FROM players p
       ORDER BY gol DESC, nama ASC`,
    )
    .all() as StatistikPemain[];
}

export function simpanKlub(data: Klub): void {
  const db = getDb();
  // Upsert: database lama bisa belum punya baris club id=1.
  db.prepare(
    `INSERT INTO club (id, nama, pelatih, kota) VALUES (1, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET nama = excluded.nama,
       pelatih = excluded.pelatih, kota = excluded.kota`,
  ).run(data.nama, data.pelatih, data.kota);
}

export function getRekapPerPemain(): RekapPemain[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT p.id, p.nama, p.nomor, p.posisi,
        COALESCE(SUM(CASE WHEN a.status = 'hadir' THEN 1 ELSE 0 END), 0) AS hadir,
        COUNT(a.status) AS tercatat
       FROM players p
       LEFT JOIN attendance a ON a.player_id = p.id
       GROUP BY p.id
       ORDER BY p.nomor ASC`,
    )
    .all() as RekapPemain[];
}

