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

function kembali(eventId: number, pesan: string): never {
  revalidatePath("/", "layout");
  redirect(`/pertandingan/${eventId}?pesan=${encodeURIComponent(pesan)}`);
}

export async function simpanSkor(formData: FormData) {
  const eventId = Number(teks(formData.get("event_id")) || 0);
  const skorKita = angkaAtauNull(formData.get("skor_kita"));
  const skorLawan = angkaAtauNull(formData.get("skor_lawan"));

  if (!eventId) {
    redirect("/pertandingan?galat=Pertandingan+tidak+ditemukan");
  }
  if (skorKita === null || skorLawan === null) {
    revalidatePath("/", "layout");
    redirect(`/pertandingan/${eventId}?galat=Isi+skor+kedua+tim`);
  }

  const db = getDb();
  db.prepare("UPDATE events SET skor_kita = ?, skor_lawan = ? WHERE id = ? AND jenis = 'pertandingan'").run(
    skorKita,
    skorLawan,
    eventId,
  );
  kembali(eventId, "Skor disimpan");
}

export async function tambahGol(formData: FormData) {
  const eventId = Number(teks(formData.get("event_id")) || 0);
  const playerId = Number(teks(formData.get("player_id")) || 0);
  const menit = angkaAtauNull(formData.get("menit"));

  if (!eventId) {
    redirect("/pertandingan?galat=Pertandingan+tidak+ditemukan");
  }
  if (!playerId) {
    revalidatePath("/", "layout");
    redirect(`/pertandingan/${eventId}?galat=Pilih+pemain+pencetak+gol`);
  }

  const db = getDb();
  db.prepare("INSERT INTO goals (event_id, player_id, menit) VALUES (?, ?, ?)").run(
    eventId,
    playerId,
    menit,
  );
  kembali(eventId, "Pencetak gol ditambahkan");
}

export async function hapusGol(formData: FormData) {
  const eventId = Number(teks(formData.get("event_id")) || 0);
  const golId = Number(teks(formData.get("id")) || 0);
  if (eventId && golId) {
    const db = getDb();
    db.prepare("DELETE FROM goals WHERE id = ?").run(golId);
  }
  kembali(eventId || 0, "Pencetak gol dihapus");
}

export async function tambahKartu(formData: FormData) {
  const eventId = Number(teks(formData.get("event_id")) || 0);
  const playerId = Number(teks(formData.get("player_id")) || 0);
  const warna = teks(formData.get("warna")) === "merah" ? "merah" : "kuning";
  const menit = angkaAtauNull(formData.get("menit"));

  if (!eventId) {
    redirect("/pertandingan?galat=Pertandingan+tidak+ditemukan");
  }
  if (!playerId) {
    revalidatePath("/", "layout");
    redirect(`/pertandingan/${eventId}?galat=Pilih+pemain+yang+mendapat+kartu`);
  }

  const db = getDb();
  db.prepare("INSERT INTO cards (event_id, player_id, warna, menit) VALUES (?, ?, ?, ?)").run(
    eventId,
    playerId,
    warna,
    menit,
  );
  kembali(eventId, "Kartu ditambahkan");
}

export async function hapusKartu(formData: FormData) {
  const eventId = Number(teks(formData.get("event_id")) || 0);
  const kartuId = Number(teks(formData.get("id")) || 0);
  if (eventId && kartuId) {
    const db = getDb();
    db.prepare("DELETE FROM cards WHERE id = ?").run(kartuId);
  }
  kembali(eventId || 0, "Kartu dihapus");
}
