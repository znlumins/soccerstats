"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAksesDb } from "@/lib/akses-db";
import { DAFTAR_STATUS, type StatusHadir } from "@/lib/data";

export async function simpanAbsensi(formData: FormData) {
  const eventId = Number(String(formData.get("event_id") ?? "0"));
  if (!eventId) {
    redirect("/absensi?galat=Sesi+tidak+ditemukan");
  }

  const db = getAksesDb();
  const sesi = await db.satu<{ id: number }>("SELECT id FROM events WHERE id = $1", [eventId]);
  if (!sesi) {
    redirect("/absensi?galat=Sesi+tidak+ditemukan");
  }

  const pemain = await db.semua<{ id: number }>("SELECT id FROM players");

  await db.transaksi(async (tx) => {
    for (const p of pemain) {
      const nilai = String(formData.get(`p${p.id}`) ?? "");
      if (!DAFTAR_STATUS.includes(nilai as StatusHadir)) continue;
      await tx.jalankan(
        `INSERT INTO attendance (event_id, player_id, status) VALUES ($1, $2, $3)
         ON CONFLICT (event_id, player_id) DO UPDATE SET status = excluded.status`,
        [eventId, p.id, nilai],
      );
    }
  });

  revalidatePath("/", "layout");
  redirect(`/absensi/${eventId}?pesan=Absensi+tersimpan`);
}
