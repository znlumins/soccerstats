"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAksesDb } from "@/lib/akses-db";

function teks(nilai: FormDataEntryValue | null): string {
  return String(nilai ?? "").trim();
}

function angkaAtauNull(nilai: FormDataEntryValue | null): number | null {
  const s = teks(nilai);
  if (s === "") return null;
  const n = Number(s);
  return Number.isInteger(n) && n >= 0 && n <= 999 ? n : null;
}

function kembali(eventId: number, kunci: "pesan" | "galat", pesan: string): never {
  revalidatePath("/", "layout");
  if (!eventId) {
    redirect(`/pertandingan?${kunci}=${encodeURIComponent(pesan)}`);
  }
  redirect(`/pertandingan/${eventId}?${kunci}=${encodeURIComponent(pesan)}`);
}

/** Pastikan sesi masih ada dan masih berjenis pertandingan. */
async function pertandinganAda(eventId: number): Promise<boolean> {
  const baris = await getAksesDb().satu<{ x: number }>(
    "SELECT 1 AS x FROM events WHERE id = $1 AND jenis = 'pertandingan'",
    [eventId],
  );
  return Boolean(baris);
}

async function pemainAda(playerId: number): Promise<boolean> {
  const baris = await getAksesDb().satu<{ x: number }>("SELECT 1 AS x FROM players WHERE id = $1", [
    playerId,
  ]);
  return Boolean(baris);
}

export async function simpanSkor(formData: FormData) {
  const eventId = Number(teks(formData.get("event_id")) || 0);
  const skorKita = angkaAtauNull(formData.get("skor_kita"));
  const skorLawan = angkaAtauNull(formData.get("skor_lawan"));

  if (!(await pertandinganAda(eventId))) {
    kembali(0, "galat", "Pertandingan tidak ditemukan");
  }
  if (skorKita === null || skorLawan === null) {
    kembali(eventId, "galat", "Isi skor kedua tim");
  }

  await getAksesDb().jalankan(
    "UPDATE events SET skor_kita = $1, skor_lawan = $2 WHERE id = $3 AND jenis = 'pertandingan'",
    [skorKita, skorLawan, eventId],
  );
  kembali(eventId, "pesan", "Skor disimpan");
}

export async function tambahGol(formData: FormData) {
  const eventId = Number(teks(formData.get("event_id")) || 0);
  const playerId = Number(teks(formData.get("player_id")) || 0);
  const menit = angkaAtauNull(formData.get("menit"));

  if (!(await pertandinganAda(eventId))) {
    kembali(0, "galat", "Pertandingan tidak ditemukan");
  }
  if (!playerId) {
    kembali(eventId, "galat", "Pilih pemain pencetak gol");
  }
  if (!(await pemainAda(playerId))) {
    kembali(eventId, "galat", "Pemain tidak ditemukan");
  }

  await getAksesDb().jalankan("INSERT INTO goals (event_id, player_id, menit) VALUES ($1, $2, $3)", [
    eventId,
    playerId,
    menit,
  ]);
  kembali(eventId, "pesan", "Pencetak gol ditambahkan");
}

export async function hapusGol(formData: FormData) {
  const eventId = Number(teks(formData.get("event_id")) || 0);
  const golId = Number(teks(formData.get("id")) || 0);
  if (!(await pertandinganAda(eventId))) {
    kembali(0, "galat", "Pertandingan tidak ditemukan");
  }
  if (!golId) {
    kembali(eventId, "galat", "Data gol tidak dikenal");
  }
  await getAksesDb().jalankan("DELETE FROM goals WHERE id = $1 AND event_id = $2", [golId, eventId]);
  kembali(eventId, "pesan", "Pencetak gol dihapus");
}

export async function tambahKartu(formData: FormData) {
  const eventId = Number(teks(formData.get("event_id")) || 0);
  const playerId = Number(teks(formData.get("player_id")) || 0);
  const warna = teks(formData.get("warna")) === "merah" ? "merah" : "kuning";
  const menit = angkaAtauNull(formData.get("menit"));

  if (!(await pertandinganAda(eventId))) {
    kembali(0, "galat", "Pertandingan tidak ditemukan");
  }
  if (!playerId) {
    kembali(eventId, "galat", "Pilih pemain yang mendapat kartu");
  }
  if (!(await pemainAda(playerId))) {
    kembali(eventId, "galat", "Pemain tidak ditemukan");
  }

  await getAksesDb().jalankan(
    "INSERT INTO cards (event_id, player_id, warna, menit) VALUES ($1, $2, $3, $4)",
    [eventId, playerId, warna, menit],
  );
  kembali(eventId, "pesan", "Kartu ditambahkan");
}

export async function hapusKartu(formData: FormData) {
  const eventId = Number(teks(formData.get("event_id")) || 0);
  const kartuId = Number(teks(formData.get("id")) || 0);
  if (!(await pertandinganAda(eventId))) {
    kembali(0, "galat", "Pertandingan tidak ditemukan");
  }
  if (!kartuId) {
    kembali(eventId, "galat", "Data kartu tidak dikenal");
  }
  await getAksesDb().jalankan("DELETE FROM cards WHERE id = $1 AND event_id = $2", [kartuId, eventId]);
  kembali(eventId, "pesan", "Kartu dihapus");
}
