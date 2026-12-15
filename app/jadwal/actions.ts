"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAksesDb } from "@/lib/akses-db";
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

  const db = getAksesDb();

  if (id > 0) {
    // Semua perubahan satu sesi disimpan sekaligus atau tidak sama sekali.
    const berhasil = await db.transaksi(async (tx) => {
      const lama = await tx.satu<{ jenis: string }>("SELECT jenis FROM events WHERE id = $1", [id]);
      // Sesi bisa sudah dihapus dari tab lain; jangan arahkan ke halaman 404.
      if (!lama) return false;

      // Pertandingan yang diubah jadi latihan: skor, gol, dan kartunya ikut dibuang
      // supaya tidak tersangkut di statistik tanpa halaman untuk menghapusnya.
      if (lama.jenis === "pertandingan" && jenis === "latihan") {
        await tx.jalankan("DELETE FROM goals WHERE event_id = $1", [id]);
        await tx.jalankan("DELETE FROM cards WHERE event_id = $1", [id]);
        await tx.jalankan("UPDATE events SET skor_kita = NULL, skor_lawan = NULL WHERE id = $1", [id]);
      }

      await tx.jalankan(
        `UPDATE events SET jenis = $1, tanggal = $2, jam = $3, lokasi = $4,
         lawan = $5, catatan = $6, musim = $7 WHERE id = $8`,
        [jenis, tanggal, jam, lokasi, lawan, catatan, musim, id],
      );
      return true;
    });

    if (!berhasil) {
      revalidatePath("/", "layout");
      redirect(`/jadwal?galat=${encodeURIComponent("Sesi ini sudah dihapus. Perubahan tidak disimpan.")}`);
    }
    revalidatePath("/", "layout");
    redirect(`/jadwal/${id}?pesan=Jadwal+disimpan`);
  }

  await db.jalankan(
    "INSERT INTO events (jenis, tanggal, jam, lokasi, lawan, catatan, musim) VALUES ($1, $2, $3, $4, $5, $6, $7)",
    [jenis, tanggal, jam, lokasi, lawan, catatan, musim],
  );

  revalidatePath("/", "layout");
  redirect("/jadwal?pesan=Jadwal+baru+ditambahkan");
}

export async function hapusSesi(formData: FormData) {
  const id = Number(teks(formData.get("id")) || 0);
  if (id > 0) {
    await getAksesDb().jalankan("DELETE FROM events WHERE id = $1", [id]);
  }
  revalidatePath("/", "layout");
  redirect("/jadwal?pesan=Sesi+dihapus");
}
