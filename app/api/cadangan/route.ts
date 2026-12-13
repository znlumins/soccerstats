import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { getDb } from "@/lib/db";
import { hariIni } from "@/lib/format";

export const dynamic = "force-dynamic";

/** Unduh salinan database yang aman, meski aplikasi sedang menulis. */
export async function GET() {
  const db = getDb();
  const sementara = path.join(os.tmpdir(), `klub-kita-cadangan-${Date.now()}.db`);

  try {
    await db.backup(sementara);
    const isi = fs.readFileSync(sementara);
    const nama = `klub-kita-${hariIni()}.db`;
    return new Response(new Uint8Array(isi), {
      headers: {
        "Content-Type": "application/vnd.sqlite3",
        "Content-Disposition": `attachment; filename="${nama}"`,
        "Content-Length": String(isi.byteLength),
        "Cache-Control": "no-store",
      },
    });
  } finally {
    fs.rmSync(sementara, { force: true });
  }
}
