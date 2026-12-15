import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { getAksesDb } from "@/lib/akses-db";
import { getDb } from "@/lib/db";
import { hariIni } from "@/lib/format";
import { TABEL_POSTGRES } from "@/lib/skema-postgres";

export const dynamic = "force-dynamic";

/** Postgres: unduh salinan semua tabel sebagai JSON. */
async function cadanganPostgres(): Promise<Response> {
  const db = getAksesDb();
  const tabel: Record<string, unknown[]> = {};
  for (const t of TABEL_POSTGRES) {
    tabel[t.nama] = await db.semua(`SELECT * FROM ${t.nama}`);
  }

  const isi = JSON.stringify(
    { dibuat: new Date().toISOString(), dialek: "postgres", tabel },
    null,
    2,
  );

  return new Response(isi, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="soccerstats-${hariIni()}.json"`,
      "Cache-Control": "no-store",
    },
  });
}

/** Unduh salinan database yang aman, meski aplikasi sedang menulis. */
export async function GET() {
  if (process.env.DB_DIALEK === "postgres") {
    return cadanganPostgres();
  }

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
