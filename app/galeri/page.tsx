import { HapusButton } from "@/components/hapus-button";
import { IkonPlus } from "@/components/icons";
import { getGaleri } from "@/lib/data";
import { formatTanggal } from "@/lib/format";
import { hapusFoto, unggahFoto } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Galeri — Klub Kita" };

export default async function HalamanGaleri({
  searchParams,
}: {
  searchParams: Promise<{ pesan?: string; galat?: string }>;
}) {
  const { pesan, galat } = await searchParams;
  const foto = getGaleri();

  return (
    <div className="space-y-4">
      <div>
        <h2 className="judul-halaman">Galeri</h2>
        <p className="subjudul">{foto.length} foto latihan dan pertandingan.</p>
      </div>

      {pesan ? <p className="pesan">{pesan}</p> : null}
      {galat ? <p className="pesan-galat">{galat}</p> : null}

      <details className="card p-4">
        <summary className="flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-brand-700">
          <IkonPlus /> Unggah foto
        </summary>
        <form action={unggahFoto} className="mt-4 space-y-3">
          <div>
            <label className="label" htmlFor="foto">
              Berkas foto
            </label>
            <input
              id="foto"
              name="foto"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              required
              className="input file:mr-3 file:rounded-lg file:border-0 file:bg-shell file:px-3 file:py-1.5 file:text-sm file:font-medium"
            />
            <p className="mt-1 text-xs text-muted">JPG, PNG, WebP, atau GIF. Maksimal 6 MB.</p>
          </div>
          <div>
            <label className="label" htmlFor="judul-foto">
              Keterangan (boleh kosong)
            </label>
            <input
              id="judul-foto"
              name="judul"
              className="input"
              placeholder="Contoh: Latihan Jumat sore"
            />
          </div>
          <button type="submit" className="btn">
            Unggah foto
          </button>
        </form>
      </details>

      {foto.length === 0 ? (
        <p className="card p-4 text-sm text-muted">
          Belum ada foto. Unggah foto pertama lewat tombol di atas.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {foto.map((f) => (
            <figure key={f.id} className="card overflow-hidden">
              <div className="relative aspect-[4/3] bg-shell">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/api/galeri/${f.berkas}`}
                  alt={f.judul || "Foto tim"}
                  className="h-full w-full object-cover"
                />
                <form
                  action={hapusFoto}
                  className="absolute right-2 top-2 rounded-xl bg-white/95 p-0.5 shadow-panel"
                >
                  <input type="hidden" name="id" value={f.id} />
                  <HapusButton label="Hapus" konfirmasi="Hapus foto ini?" />
                </form>
              </div>
              <figcaption className="p-3">
                <p className="truncate text-sm font-medium">{f.judul || "Tanpa keterangan"}</p>
                <p className="text-[11px] text-muted">{formatTanggal(f.tanggal)}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}
