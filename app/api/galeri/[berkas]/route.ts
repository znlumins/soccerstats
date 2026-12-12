import fs from "node:fs/promises";
import path from "node:path";

export const dynamic = "force-dynamic";

const TIPE: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ berkas: string }> },
) {
  const { berkas } = await params;
  if (!/^[a-z0-9-]+\.(jpg|png|webp|gif)$/i.test(berkas)) {
    return new Response("Tidak ditemukan", { status: 404 });
  }

  const ext = berkas.split(".").pop()?.toLowerCase() ?? "";
  try {
    const data = await fs.readFile(path.join(process.cwd(), "data", "galeri", berkas));
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": TIPE[ext] ?? "application/octet-stream",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch {
    return new Response("Tidak ditemukan", { status: 404 });
  }
}
