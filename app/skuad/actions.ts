"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAksesDb } from "@/lib/akses-db";
import { DAFTAR_POSISI } from "@/lib/data";
import { tanggalValid } from "@/lib/format";

function teks(nilai: FormDataEntryValue | null): string {
  return String(nilai ?? "").trim();
}

export async function simpanPemain(formData: FormData) {
  const id = Number(teks(formData.get("id")) || 0);
  const nama = teks(formData.get("nama"));
  const nomor = Number(teks(formData.get("nomor")));
  const posisi = teks(formData.get("posisi"));
  const tanggalLahir = teks(formData.get("tanggal_lahir"));
  const telepon = teks(formData.get("telepon"));
  const catatan = teks(formData.get("catatan"));

  // Kembali ke form yang sama: halaman ubah kalau sedang mengubah pemain.
  const kembali = (kunci: "pesan" | "galat", pesan: string): never => {
    const query = `${kunci}=${encodeURIComponent(pesan)}`;
    redirect(id > 0 ? `/skuad/${id}?${query}` : `/skuad?${query}`);
  };

  if (!nama) {
    kembali("galat", "Nama pemain harus diisi");
  }
  if (!Number.isInteger(nomor) || nomor < 1 || nomor > 99) {
    kembali("galat", "Nomor punggung harus angka 1 sampai 99");
  }
  if (!DAFTAR_POSISI.includes(posisi as never)) {
    kembali("galat", "Posisi tidak dikenal");
  }
  // Tanggal lahir boleh kosong, tapi kalau diisi harus tanggal yang ada.
  if (tanggalLahir && !tanggalValid(tanggalLahir)) {
    kembali("galat", "Tanggal lahir tidak valid");
  }

  const db = getAksesDb();
  let idTersimpan = id;
  if (id > 0) {
    const hasil = await db.jalankan(
      `UPDATE players SET nama = $1, nomor = $2, posisi = $3, tanggal_lahir = $4,
       telepon = $5, catatan = $6 WHERE id = $7`,
      [nama, nomor, posisi, tanggalLahir, telepon, catatan, id],
    );
    // Pemain bisa sudah dihapus dari tab lain; jangan arahkan ke halaman 404.
    if (hasil.perubahan === 0) {
      revalidatePath("/", "layout");
      redirect(`/skuad?galat=${encodeURIComponent("Pemain ini sudah dihapus. Perubahan tidak disimpan.")}`);
    }
  } else {
    const hasil = await db.jalankan(
      `INSERT INTO players (nama, nomor, posisi, tanggal_lahir, telepon, catatan)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [nama, nomor, posisi, tanggalLahir, telepon, catatan],
    );
    idTersimpan = hasil.id ?? 0;
  }

  // Nomor kembar tidak dilarang, hanya diberi catatan.
  const kembar = await db.satu<{ nama: string }>(
    "SELECT nama FROM players WHERE nomor = $1 AND id <> $2 LIMIT 1",
    [nomor, idTersimpan],
  );
  const catatanNomor = kembar ? ` Nomor ${nomor} juga dipakai ${kembar.nama}.` : "";

  revalidatePath("/", "layout");
  kembali(
    "pesan",
    (id > 0 ? "Data pemain disimpan." : "Pemain baru ditambahkan.") + catatanNomor,
  );
}

export async function hapusPemain(formData: FormData) {
  const id = Number(teks(formData.get("id")) || 0);
  if (id > 0) {
    await getAksesDb().jalankan("DELETE FROM players WHERE id = $1", [id]);
  }
  revalidatePath("/", "layout");
  redirect("/skuad?pesan=Pemain+dihapus");
}
