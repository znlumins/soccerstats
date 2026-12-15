"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { simpanKlub } from "@/lib/data";

export async function simpanInfoKlub(formData: FormData) {
  const nama = String(formData.get("nama") ?? "").trim();
  const pelatih = String(formData.get("pelatih") ?? "").trim();
  const kota = String(formData.get("kota") ?? "").trim();

  if (!nama || !pelatih) {
    redirect("/info?galat=Nama+klub+dan+nama+pelatih+harus+diisi");
  }

  await simpanKlub({ id: 1, nama, pelatih, kota });
  revalidatePath("/", "layout");
  redirect("/info?pesan=Info+klub+disimpan");
}
