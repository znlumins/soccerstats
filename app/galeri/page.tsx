import { HapusButton } from "@/components/hapus-button";
import { IkonPlus } from "@/components/icons";
import { getGaleri, getPemain, getTagFoto } from "@/lib/data";
import { formatTanggal } from "@/lib/format";
import { PesanBanner } from "@/components/pesan-banner";
import { hapusFoto, hapusTag, tagFoto, unggahFoto } from "./actions";
import { NAMA_APLIKASI } from "@/lib/app";

export const dynamic = "force-dynamic";
export const metadata = { title: `Galeri — ${NAMA_APLIKASI}` };

export default async function HalamanGaleri({
  searchParams,
}: {
  searchParams: Promise<{ pesan?: string; galat?: string }>;
}) {
  const { pesan, galat } = await searchParams;
  const foto = await getGaleri();
  const pemain = await getPemain();
  // Tag diambil sekali untuk semua foto, bukan di dalam render.
  const tagPerFoto = await Promise.all(foto.map((f) => getTagFoto(f.id)));

  return (
    <div className="space-y-4">
      <div>
        <h2 className="judul-halaman">Galeri</h2>
        <p className="subjudul">{foto.length} foto latihan dan pertandingan.</p>
      </div>

      <PesanBanner pesan={pesan} galat={galat} />

      <details className="card p-4">
        <summary className="buka">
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
          {foto.map((f, i) => {
            const tag = tagPerFoto[i] ?? [];
            const belumTag = pemain.filter((p) => !tag.some((t) => t.player_id === p.id));
            return (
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
                    className="absolute inset-x-1.5 top-1.5 flex justify-end"
                  >
                    <input type="hidden" name="id" value={f.id} />
                    <HapusButton label="Hapus" konfirmasi="Hapus foto ini?" tumpuk />
                  </form>
                </div>
                <figcaption className="space-y-2 p-3">
                  <p className="truncate text-sm font-medium">{f.judul || "Tanpa keterangan"}</p>
                  <p className="text-[11px] text-muted">{formatTanggal(f.tanggal)}</p>
                  {tag.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {tag.map((t) => (
                        <form key={t.player_id} action={hapusTag}>
                          <input type="hidden" name="gallery_id" value={f.id} />
                          <input type="hidden" name="player_id" value={t.player_id} />
                          <button
                            type="submit"
                            className="rounded-full bg-shell px-2 py-0.5 text-[11px] text-ink hover:bg-line"
                            title="Hapus tag"
                          >
                            {t.nama} ×
                          </button>
                        </form>
                      ))}
                    </div>
                  ) : null}
                  {belumTag.length > 0 ? (
                    <form action={tagFoto} className="flex gap-1">
                      <input type="hidden" name="gallery_id" value={f.id} />
                      <select name="player_id" className="input py-1 text-xs">
                        {belumTag.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.nama}
                          </option>
                        ))}
                      </select>
                      <button type="submit" className="btn-kecil">
                        Tag
                      </button>
                    </form>
                  ) : null}
                </figcaption>
              </figure>
            );
          })}
        </div>
      )}
    </div>
  );
}
