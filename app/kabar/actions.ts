"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAksesDb } from "@/lib/akses-db";
import { hariIni, tanggalValid } from "@/lib/format";

function teks(nilai: FormDataEntryValue | null): string {
  return String(nilai ?? "").trim();
}

export async function tambahKabar(formData: FormData) {
  const judul = teks(formData.get("judul"));
  const isi = teks(formData.get("isi"));
  const tanggal = teks(formData.get("tanggal")) || hariIni();

  if (!judul || !isi) {
    redirect("/kabar?galat=Judul+dan+isi+harus+diisi");
  }
  if (!tanggalValid(tanggal)) {
    redirect("/kabar?galat=Tanggal+tidak+valid");
  }

  await getAksesDb().jalankan("INSERT INTO news (judul, isi, tanggal) VALUES ($1, $2, $3)", [
    judul,
    isi,
    tanggal,
  ]);

  revalidatePath("/", "layout");
  redirect("/kabar?pesan=Kabar+ditambahkan");
}

export async function hapusKabar(formData: FormData) {
  const id = Number(teks(formData.get("id")) || 0);
  if (id > 0) {
    await getAksesDb().jalankan("DELETE FROM news WHERE id = $1", [id]);
  }
  revalidatePath("/", "layout");
  redirect("/kabar?pesan=Kabar+dihapus");
}
