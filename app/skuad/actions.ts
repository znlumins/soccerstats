"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { DAFTAR_POSISI } from "@/lib/data";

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

  if (!nama) {
    redirect("/skuad?galat=Nama+pemain+harus+diisi");
  }
  if (!Number.isInteger(nomor) || nomor < 1 || nomor > 99) {
    redirect("/skuad?galat=Nomor+punggung+harus+angka+1+sampai+99");
  }
  if (!DAFTAR_POSISI.includes(posisi as never)) {
    redirect("/skuad?galat=Posisi+tidak+dikenal");
  }

  const db = getDb();
  if (id > 0) {
    db.prepare(
      "UPDATE players SET nama = ?, nomor = ?, posisi = ?, tanggal_lahir = ?, telepon = ? WHERE id = ?",
    ).run(nama, nomor, posisi, tanggalLahir, telepon, id);
  } else {
    db.prepare(
      "INSERT INTO players (nama, nomor, posisi, tanggal_lahir, telepon) VALUES (?, ?, ?, ?, ?)",
    ).run(nama, nomor, posisi, tanggalLahir, telepon);
  }

  revalidatePath("/", "layout");
  redirect(id > 0 ? `/skuad?pesan=Data+pemain+disimpan` : "/skuad?pesan=Pemain+baru+ditambahkan");
}

export async function hapusPemain(formData: FormData) {
  const id = Number(teks(formData.get("id")) || 0);
  if (id > 0) {
    const db = getDb();
    db.prepare("DELETE FROM players WHERE id = ?").run(id);
  }
  revalidatePath("/", "layout");
  redirect("/skuad?pesan=Pemain+dihapus");
}
