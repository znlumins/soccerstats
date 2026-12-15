"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { tanggalValid } from "@/lib/format";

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
  const catatan = teks(formData.get("catatan"));
  const musim = teks(formData.get("musim")) || new Date().getFullYear().toString();

  if (!tanggal || !jam || !lokasi) {
    const query = "galat=Tanggal%2C+jam%2C+dan+lokasi+harus+diisi";
    redirect(id > 0 ? `/jadwal/${id}?${query}` : `/jadwal?${query}`);
  }
  if (!tanggalValid(tanggal)) {
    const query = "galat=Tanggal+tidak+valid";
    redirect(id > 0 ? `/jadwal/${id}?${query}` : `/jadwal?${query}`);
  }

  const db = getDb();

  if (id > 0) {
    // Semua perubahan satu sesi disimpan sekaligus atau tidak sama sekali.
    const ubah = db.transaction((): boolean => {
      const lama = db.prepare("SELECT jenis FROM events WHERE id = ?").get(id) as
        | { jenis: string }
        | undefined;
      // Sesi bisa sudah dihapus dari tab lain; jangan arahkan ke halaman 404.
      if (!lama) return false;

      // Pertandingan yang diubah jadi latihan: skor, gol, dan kartunya ikut dibuang
      // supaya tidak tersangkut di statistik tanpa halaman untuk menghapusnya.
      if (lama.jenis === "pertandingan" && jenis === "latihan") {
        db.prepare("DELETE FROM goals WHERE event_id = ?").run(id);
        db.prepare("DELETE FROM cards WHERE event_id = ?").run(id);
        db.prepare("UPDATE events SET skor_kita = NULL, skor_lawan = NULL WHERE id = ?").run(id);
      }

      db.prepare(
        "UPDATE events SET jenis = ?, tanggal = ?, jam = ?, lokasi = ?, lawan = ?, catatan = ?, musim = ? WHERE id = ?",
      ).run(jenis, tanggal, jam, lokasi, lawan, catatan, musim, id);
      return true;
    });

    if (!ubah()) {
      revalidatePath("/", "layout");
      redirect(`/jadwal?galat=${encodeURIComponent("Sesi ini sudah dihapus. Perubahan tidak disimpan.")}`);
    }
    revalidatePath("/", "layout");
    redirect(`/jadwal/${id}?pesan=Jadwal+disimpan`);
  }

  db.prepare(
    "INSERT INTO events (jenis, tanggal, jam, lokasi, lawan, catatan, musim) VALUES (?, ?, ?, ?, ?, ?, ?)",
  ).run(jenis, tanggal, jam, lokasi, lawan, catatan, musim);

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
