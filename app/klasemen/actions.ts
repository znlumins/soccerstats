"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAksesDb } from "@/lib/akses-db";

const KOLOM = [
  "tim",
  "jumlah_main",
  "menang",
  "seri",
  "kalah",
  "gol_masuk",
  "gol_bobol",
] as const;

function teks(nilai: FormDataEntryValue | null): string {
  return String(nilai ?? "").trim();
}

function angka(nilai: FormDataEntryValue | null): number | null {
  const s = teks(nilai);
  // Number("") bernilai 0, jadi kolom kosong harus ditolak lebih dulu.
  if (s === "") return null;
  const n = Number(s);
  return Number.isInteger(n) && n >= 0 && n <= 999 ? n : null;
}

/** Kembali ke form yang sama, bawa pesan error dan isian yang tadi diketik. */
function kembaliKeForm(id: number, pesan: string, formData: FormData): never {
  const query = new URLSearchParams({ galat: pesan });
  for (const kolom of KOLOM) {
    query.set(kolom, String(formData.get(kolom) ?? ""));
  }
  redirect(`${id > 0 ? `/klasemen/${id}` : "/klasemen"}?${query.toString()}`);
}

export async function simpanBaris(formData: FormData) {
  const id = Number(teks(formData.get("id")) || 0);
  const tim = teks(formData.get("tim"));
  const jumlahMain = angka(formData.get("jumlah_main"));
  const menang = angka(formData.get("menang"));
  const seri = angka(formData.get("seri"));
  const kalah = angka(formData.get("kalah"));
  const golMasuk = angka(formData.get("gol_masuk"));
  const golBobol = angka(formData.get("gol_bobol"));

  if (!tim) {
    kembaliKeForm(id, "Nama tim harus diisi", formData);
  }
  if (
    jumlahMain === null ||
    menang === null ||
    seri === null ||
    kalah === null ||
    golMasuk === null ||
    golBobol === null
  ) {
    kembaliKeForm(id, "Isi angka 0 sampai 999 di semua kolom", formData);
  }
  if (menang + seri + kalah !== jumlahMain) {
    kembaliKeForm(
      id,
      "Jumlah menang, seri, dan kalah harus sama dengan jumlah main",
      formData,
    );
  }

  const db = getAksesDb();
  if (id > 0) {
    const hasil = await db.jalankan(
      `UPDATE standings SET tim = $1, jumlah_main = $2, menang = $3, seri = $4,
       kalah = $5, gol_masuk = $6, gol_bobol = $7 WHERE id = $8`,
      [tim, jumlahMain, menang, seri, kalah, golMasuk, golBobol, id],
    );
    // Baris bisa sudah dihapus di tab lain; jangan arahkan ke halaman 404.
    if (hasil.perubahan === 0) {
      revalidatePath("/", "layout");
      redirect(
        `/klasemen?galat=${encodeURIComponent("Baris klasemen ini sudah dihapus. Perubahan tidak disimpan.")}`,
      );
    }
    revalidatePath("/", "layout");
    redirect(`/klasemen/${id}?pesan=Baris+klasemen+disimpan`);
  }

  await db.jalankan(
    `INSERT INTO standings (tim, jumlah_main, menang, seri, kalah, gol_masuk, gol_bobol)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [tim, jumlahMain, menang, seri, kalah, golMasuk, golBobol],
  );

  revalidatePath("/", "layout");
  redirect("/klasemen?pesan=Tim+ditambahkan+ke+klasemen");
}

export async function hapusBaris(formData: FormData) {
  const id = Number(teks(formData.get("id")) || 0);
  if (id > 0) {
    await getAksesDb().jalankan("DELETE FROM standings WHERE id = $1", [id]);
  }
  revalidatePath("/", "layout");
  redirect("/klasemen?pesan=Tim+dihapus+dari+klasemen");
}
