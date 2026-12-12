"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";

function teks(nilai: FormDataEntryValue | null): string {
  return String(nilai ?? "").trim();
}

export async function simpanSesi(formData: FormData) {
  const id = Number(teks(formData.get("id")) || 0);
  const jenis = teks(formData.get("jenis")) === "pertandingan" ? "pertandingan" : "latihan";
  const tanggal = teks(formData.get("tanggal"));
  const jam = teks(formData.get("jam"));
  const lokasi = teks(formData.get("lokasi"));
  const lawan = jenis === "pertandingan" ? teks(formData.get("lawan")) || "Belum ditentukan" : "";

  if (!tanggal || !jam || !lokasi) {
    redirect("/jadwal?galat=Tanggal%2C+jam%2C+dan+lokasi+harus+diisi");
  }

  const db = getDb();

  if (id > 0) {
    db.prepare(
      "UPDATE events SET jenis = ?, tanggal = ?, jam = ?, lokasi = ?, lawan = ? WHERE id = ?",
    ).run(jenis, tanggal, jam, lokasi, lawan, id);
    revalidatePath("/", "layout");
    redirect(`/jadwal/${id}?pesan=Jadwal+disimpan`);
  }

  db.prepare(
    "INSERT INTO events (jenis, tanggal, jam, lokasi, lawan) VALUES (?, ?, ?, ?, ?)",
  ).run(jenis, tanggal, jam, lokasi, lawan);

  revalidatePath("/", "layout");
  redirect("/jadwal?pesan=Jadwal+baru+ditambahkan");
}

export async function hapusSesi(formData: FormData) {
  const id = Number(teks(formData.get("id")) || 0);
  if (id > 0) {
    const db = getDb();
    db.prepare("DELETE FROM events WHERE id = ?").run(id);
  }
  revalidatePath("/", "layout");
  redirect("/jadwal?pesan=Sesi+dihapus");
}
