"use server";

import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { hariIni } from "@/lib/format";

const TIPE_FOTO: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

const BATAS_UKURAN = 6 * 1024 * 1024;
const FOLDER = () => path.join(process.cwd(), "data", "galeri");

export async function unggahFoto(formData: FormData) {
  const foto = formData.get("foto");
  const judul = String(formData.get("judul") ?? "").trim();

  if (!(foto instanceof File) || foto.size === 0) {
    redirect("/galeri?galat=Pilih+foto+dulu");
  }
  if (!TIPE_FOTO[foto.type]) {
    redirect("/galeri?galat=Format+foto+harus+JPG%2C+PNG%2C+WebP%2C+atau+GIF");
  }
  if (foto.size > BATAS_UKURAN) {
    redirect("/galeri?galat=Ukuran+foto+maksimal+6+MB");
  }

  fs.mkdirSync(FOLDER(), { recursive: true });
  const berkas = `${Date.now()}-${randomUUID().slice(0, 8)}.${TIPE_FOTO[foto.type]}`;
  fs.writeFileSync(path.join(FOLDER(), berkas), Buffer.from(await foto.arrayBuffer()));

  const db = getDb();
  db.prepare("INSERT INTO gallery (judul, berkas, tanggal) VALUES (?, ?, ?)").run(
    judul,
    berkas,
    hariIni(),
  );

  revalidatePath("/", "layout");
  redirect("/galeri?pesan=Foto+ditambahkan");
}

export async function tagFoto(formData: FormData) {
  const galleryId = Number(String(formData.get("gallery_id") ?? "0"));
  const playerId = Number(String(formData.get("player_id") ?? "0"));
  if (galleryId > 0 && playerId > 0) {
    const db = getDb();
    db.prepare(
      "INSERT OR IGNORE INTO gallery_tags (gallery_id, player_id) VALUES (?, ?)",
    ).run(galleryId, playerId);
  }
  revalidatePath("/", "layout");
  redirect("/galeri?pesan=Tag+pemain+ditambahkan");
}

export async function hapusTag(formData: FormData) {
  const galleryId = Number(String(formData.get("gallery_id") ?? "0"));
  const playerId = Number(String(formData.get("player_id") ?? "0"));
  if (galleryId > 0 && playerId > 0) {
    const db = getDb();
    db.prepare("DELETE FROM gallery_tags WHERE gallery_id = ? AND player_id = ?").run(
      galleryId,
      playerId,
    );
  }
  revalidatePath("/", "layout");
  redirect("/galeri?pesan=Tag+pemain+dihapus");
}

export async function hapusFoto(formData: FormData) {
  const id = Number(String(formData.get("id") ?? "0"));
  if (id > 0) {
    const db = getDb();
    const foto = db.prepare("SELECT berkas FROM gallery WHERE id = ?").get(id) as
      | { berkas: string }
      | undefined;
    db.prepare("DELETE FROM gallery WHERE id = ?").run(id);
    if (foto) {
      try {
        fs.unlinkSync(path.join(FOLDER(), foto.berkas));
      } catch {
        // Berkas sudah tidak ada; baris database tetap terhapus.
      }
    }
  }
  revalidatePath("/", "layout");
  redirect("/galeri?pesan=Foto+dihapus");
}
