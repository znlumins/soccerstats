"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";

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
function pertandinganAda(eventId: number): boolean {
  const db = getDb();
  return Boolean(
    db.prepare("SELECT 1 FROM events WHERE id = ? AND jenis = 'pertandingan'").get(eventId),
  );
}

function pemainAda(playerId: number): boolean {
  const db = getDb();
  return Boolean(db.prepare("SELECT 1 FROM players WHERE id = ?").get(playerId));
}

export async function simpanSkor(formData: FormData) {
  const eventId = Number(teks(formData.get("event_id")) || 0);
  const skorKita = angkaAtauNull(formData.get("skor_kita"));
  const skorLawan = angkaAtauNull(formData.get("skor_lawan"));

  if (!pertandinganAda(eventId)) {
    kembali(0, "galat", "Pertandingan tidak ditemukan");
  }
  if (skorKita === null || skorLawan === null) {
    kembali(eventId, "galat", "Isi skor kedua tim");
  }

  const db = getDb();
  db.prepare(
    "UPDATE events SET skor_kita = ?, skor_lawan = ? WHERE id = ? AND jenis = 'pertandingan'",
  ).run(skorKita, skorLawan, eventId);
  kembali(eventId, "pesan", "Skor disimpan");
}

export async function tambahGol(formData: FormData) {
  const eventId = Number(teks(formData.get("event_id")) || 0);
  const playerId = Number(teks(formData.get("player_id")) || 0);
  const menit = angkaAtauNull(formData.get("menit"));

  if (!pertandinganAda(eventId)) {
    kembali(0, "galat", "Pertandingan tidak ditemukan");
  }
  if (!playerId) {
    kembali(eventId, "galat", "Pilih pemain pencetak gol");
  }
  if (!pemainAda(playerId)) {
    kembali(eventId, "galat", "Pemain tidak ditemukan");
  }

  const db = getDb();
  db.prepare("INSERT INTO goals (event_id, player_id, menit) VALUES (?, ?, ?)").run(
    eventId,
    playerId,
    menit,
  );
  kembali(eventId, "pesan", "Pencetak gol ditambahkan");
}

export async function hapusGol(formData: FormData) {
  const eventId = Number(teks(formData.get("event_id")) || 0);
  const golId = Number(teks(formData.get("id")) || 0);
  if (!pertandinganAda(eventId)) {
    kembali(0, "galat", "Pertandingan tidak ditemukan");
  }
  if (!golId) {
    kembali(eventId, "galat", "Data gol tidak dikenal");
  }
  const db = getDb();
  db.prepare("DELETE FROM goals WHERE id = ? AND event_id = ?").run(golId, eventId);
  kembali(eventId, "pesan", "Pencetak gol dihapus");
}

export async function tambahKartu(formData: FormData) {
  const eventId = Number(teks(formData.get("event_id")) || 0);
  const playerId = Number(teks(formData.get("player_id")) || 0);
  const warna = teks(formData.get("warna")) === "merah" ? "merah" : "kuning";
  const menit = angkaAtauNull(formData.get("menit"));

  if (!pertandinganAda(eventId)) {
    kembali(0, "galat", "Pertandingan tidak ditemukan");
  }
  if (!playerId) {
    kembali(eventId, "galat", "Pilih pemain yang mendapat kartu");
  }
  if (!pemainAda(playerId)) {
    kembali(eventId, "galat", "Pemain tidak ditemukan");
  }

  const db = getDb();
  db.prepare("INSERT INTO cards (event_id, player_id, warna, menit) VALUES (?, ?, ?, ?)").run(
    eventId,
    playerId,
    warna,
    menit,
  );
  kembali(eventId, "pesan", "Kartu ditambahkan");
}

export async function hapusKartu(formData: FormData) {
  const eventId = Number(teks(formData.get("event_id")) || 0);
  const kartuId = Number(teks(formData.get("id")) || 0);
  if (!pertandinganAda(eventId)) {
    kembali(0, "galat", "Pertandingan tidak ditemukan");
  }
  if (!kartuId) {
    kembali(eventId, "galat", "Data kartu tidak dikenal");
  }
  const db = getDb();
  db.prepare("DELETE FROM cards WHERE id = ? AND event_id = ?").run(kartuId, eventId);
  kembali(eventId, "pesan", "Kartu dihapus");
}
