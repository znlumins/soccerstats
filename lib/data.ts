import { getAksesDb } from "./akses-db.ts";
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

export async function getKlub(): Promise<Klub> {
  const klub = await getAksesDb().satu<Klub>("SELECT * FROM club WHERE id = $1", [1]);
  return klub ?? { id: 1, nama: "Klub Saya", pelatih: "-", kota: "-" };
}

export async function getPemain(): Promise<Pemain[]> {
  return getAksesDb().semua<Pemain>("SELECT * FROM players ORDER BY nomor ASC, nama ASC");
}

export async function getSatuPemain(id: number): Promise<Pemain | undefined> {
  return getAksesDb().satu<Pemain>("SELECT * FROM players WHERE id = $1", [id]);
}

export async function getSatuSesi(id: number): Promise<Sesi | undefined> {
  return getAksesDb().satu<Sesi>(
    "SELECT *, COALESCE(NULLIF(musim, ''), substr(tanggal, 1, 4)) AS musim FROM events WHERE id = $1",
    [id],
  );
}

export async function getDaftarMusim(): Promise<string[]> {
  const rows = await getAksesDb().semua<{ musim: string }>(
    "SELECT DISTINCT COALESCE(NULLIF(musim, ''), substr(tanggal, 1, 4)) AS musim FROM events ORDER BY musim DESC",
  );
  return rows.map((r) => r.musim).filter(Boolean);
}

export async function getSesiRingkas(): Promise<SesiRingkas[]> {
  return getAksesDb().semua<SesiRingkas>(
    `SELECT e.*, COALESCE(NULLIF(e.musim, ''), substr(e.tanggal, 1, 4)) AS musim,
      (SELECT COUNT(*) FROM attendance a WHERE a.event_id = e.id) AS tercatat,
      (SELECT COUNT(*) FROM attendance a WHERE a.event_id = e.id AND a.status = 'hadir') AS hadir
     FROM events e
     ORDER BY e.tanggal DESC, e.jam DESC`,
  );
}

export async function getSesiBerikutnya(): Promise<Sesi | undefined> {
  return getAksesDb().satu<Sesi>(
    "SELECT * FROM events WHERE tanggal >= $1 ORDER BY tanggal ASC, jam ASC LIMIT 1",
    [hariIni()],
  );
}

export async function getPertandingan(): Promise<Sesi[]> {
  return getAksesDb().semua<Sesi>(
    "SELECT *, COALESCE(NULLIF(musim, ''), substr(tanggal, 1, 4)) AS musim FROM events WHERE jenis = 'pertandingan' ORDER BY tanggal DESC, jam DESC",
  );
}

export async function getPertandinganTerakhir(): Promise<Sesi | undefined> {
  return getAksesDb().satu<Sesi>(
    `SELECT * FROM events
     WHERE jenis = 'pertandingan' AND skor_kita IS NOT NULL AND skor_lawan IS NOT NULL
     ORDER BY tanggal DESC, jam DESC LIMIT 1`,
  );
}

export async function getRekapTanding(): Promise<RekapTanding> {
  const row = await getAksesDb().satu<RekapTanding>(
    `SELECT
      COUNT(*) AS main,
      COALESCE(SUM(CASE WHEN skor_kita > skor_lawan THEN 1 ELSE 0 END), 0) AS menang,
      COALESCE(SUM(CASE WHEN skor_kita = skor_lawan THEN 1 ELSE 0 END), 0) AS seri,
      COALESCE(SUM(CASE WHEN skor_kita < skor_lawan THEN 1 ELSE 0 END), 0) AS kalah,
      COALESCE(SUM(skor_kita - skor_lawan), 0) AS selisih
     FROM events
     WHERE jenis = 'pertandingan' AND skor_kita IS NOT NULL AND skor_lawan IS NOT NULL`,
  );
  return row as RekapTanding;
}

export async function getGol(eventId: number): Promise<Gol[]> {
  return getAksesDb().semua<Gol>(
    `SELECT g.id, g.player_id, p.nama, g.menit
     FROM goals g JOIN players p ON p.id = g.player_id
     JOIN events e ON e.id = g.event_id AND e.jenis = 'pertandingan'
     WHERE g.event_id = $1
     ORDER BY COALESCE(g.menit, 999) ASC, g.id ASC`,
    [eventId],
  );
}

export async function getKartu(eventId: number): Promise<Kartu[]> {
  return getAksesDb().semua<Kartu>(
    `SELECT c.id, c.player_id, p.nama, c.warna, c.menit
     FROM cards c JOIN players p ON p.id = c.player_id
     JOIN events e ON e.id = c.event_id AND e.jenis = 'pertandingan'
     WHERE c.event_id = $1
     ORDER BY COALESCE(c.menit, 999) ASC, c.id ASC`,
    [eventId],
  );
}

export async function getAbsensi(eventId: number): Promise<Record<number, StatusHadir>> {
  const rows = await getAksesDb().semua<{ player_id: number; status: StatusHadir }>(
    "SELECT player_id, status FROM attendance WHERE event_id = $1",
    [eventId],
  );
  const hasil: Record<number, StatusHadir> = {};
  for (const r of rows) hasil[r.player_id] = r.status;
  return hasil;
}

export async function getRekapKehadiran(): Promise<RekapKehadiran> {
  const row = await getAksesDb().satu<RekapKehadiran>(
    `SELECT
      COUNT(DISTINCT event_id) AS sesi,
      COUNT(*) AS total,
      COALESCE(SUM(CASE WHEN status = 'hadir' THEN 1 ELSE 0 END), 0) AS hadir,
      COALESCE(SUM(CASE WHEN status = 'izin' THEN 1 ELSE 0 END), 0) AS izin,
      COALESCE(SUM(CASE WHEN status = 'sakit' THEN 1 ELSE 0 END), 0) AS sakit,
      COALESCE(SUM(CASE WHEN status = 'tanpa_kabar' THEN 1 ELSE 0 END), 0) AS tanpaKabar
     FROM attendance`,
  );
  return row as RekapKehadiran;
}

export async function getKabar(batas = 50): Promise<Kabar[]> {
  return getAksesDb().semua<Kabar>("SELECT * FROM news ORDER BY tanggal DESC, id DESC LIMIT $1", [batas]);
}

export async function getJumlahKabar(): Promise<number> {
  const row = await getAksesDb().satu<{ c: number }>("SELECT COUNT(*) AS c FROM news");
  return row?.c ?? 0;
}

export async function getGaleri(): Promise<Foto[]> {
  return getAksesDb().semua<Foto>("SELECT * FROM gallery ORDER BY id DESC");
}

export async function getTagFoto(galleryId: number): Promise<{ player_id: number; nama: string }[]> {
  return getAksesDb().semua<{ player_id: number; nama: string }>(
    `SELECT t.player_id, p.nama FROM gallery_tags t JOIN players p ON p.id = t.player_id WHERE t.gallery_id = $1 ORDER BY p.nama`,
    [galleryId],
  );
}

export async function getKlasemen(): Promise<BarisKlasemen[]> {
  return getAksesDb().semua<BarisKlasemen>(
    `SELECT * FROM standings
     ORDER BY (menang * 3 + seri) DESC, (gol_masuk - gol_bobol) DESC, gol_masuk DESC, tim ASC`,
  );
}

export async function getSatuKlasemen(id: number): Promise<BarisKlasemen | undefined> {
  return getAksesDb().satu<BarisKlasemen>("SELECT * FROM standings WHERE id = $1", [id]);
}

export async function getStatistikPemain(): Promise<StatistikPemain[]> {
  return getAksesDb().semua<StatistikPemain>(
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
  );
}

export async function simpanKlub(data: Klub): Promise<void> {
  // Upsert: database lama bisa belum punya baris club id=1.
  await getAksesDb().jalankan(
    `INSERT INTO club (id, nama, pelatih, kota) VALUES (1, $1, $2, $3)
     ON CONFLICT (id) DO UPDATE SET nama = excluded.nama,
       pelatih = excluded.pelatih, kota = excluded.kota
     RETURNING id`,
    [data.nama, data.pelatih, data.kota],
  );
}

export async function getRekapPerPemain(): Promise<RekapPemain[]> {
  return getAksesDb().semua<RekapPemain>(
    `SELECT p.id, p.nama, p.nomor, p.posisi,
      COALESCE(SUM(CASE WHEN a.status = 'hadir' THEN 1 ELSE 0 END), 0) AS hadir,
      COUNT(a.status) AS tercatat
     FROM players p
     LEFT JOIN attendance a ON a.player_id = p.id
     GROUP BY p.id
     ORDER BY p.nomor ASC`,
  );
}
