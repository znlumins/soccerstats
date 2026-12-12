"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { DAFTAR_STATUS, type StatusHadir } from "@/lib/data";

export async function simpanAbsensi(formData: FormData) {
  const eventId = Number(String(formData.get("event_id") ?? "0"));
  if (!eventId) {
    redirect("/absensi?galat=Sesi+tidak+ditemukan");
  }

  const db = getDb();
  const sesi = db.prepare("SELECT id FROM events WHERE id = ?").get(eventId) as
    | { id: number }
    | undefined;
  if (!sesi) {
    redirect("/absensi?galat=Sesi+tidak+ditemukan");
  }

  const pemain = db.prepare("SELECT id FROM players").all() as { id: number }[];
  const simpan = db.prepare(
    `INSERT INTO attendance (event_id, player_id, status) VALUES (?, ?, ?)
     ON CONFLICT(event_id, player_id) DO UPDATE SET status = excluded.status`,
  );

  const jalankan = db.transaction(() => {
    for (const p of pemain) {
      const nilai = String(formData.get(`p${p.id}`) ?? "");
      if (!DAFTAR_STATUS.includes(nilai as StatusHadir)) continue;
      simpan.run(eventId, p.id, nilai);
    }
  });
  jalankan();

  revalidatePath("/", "layout");
  redirect(`/absensi/${eventId}?pesan=Absensi+tersimpan`);
}
