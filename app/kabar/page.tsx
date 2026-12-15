import { HapusButton } from "@/components/hapus-button";
import { IkonPlus } from "@/components/icons";
import { getKabar, getKlub } from "@/lib/data";
import { formatTanggal, hariIni } from "@/lib/format";
import { teksKabar } from "@/lib/bagikan";
import { TombolBagikanWa } from "@/components/tombol-bagikan-wa";
import { PesanBanner } from "@/components/pesan-banner";
import { hapusKabar, tambahKabar } from "./actions";
import { NAMA_APLIKASI } from "@/lib/app";

export const dynamic = "force-dynamic";
export const metadata = { title: `Kabar — ${NAMA_APLIKASI}` };

export default async function HalamanKabar({
  searchParams,
}: {
  searchParams: Promise<{ pesan?: string; galat?: string }>;
}) {
  const { pesan, galat } = await searchParams;
  const daftar = await getKabar();
  const klub = await getKlub();

  return (
    <div className="space-y-4">
      <div>
        <h2 className="judul-halaman">Kabar</h2>
        <p className="subjudul">Pengumuman singkat untuk pemain dan orang tua.</p>
      </div>

      <PesanBanner pesan={pesan} galat={galat} />

      <details className="card p-4">
        <summary className="buka">
          <IkonPlus /> Tulis kabar baru
        </summary>
        <form action={tambahKabar} className="mt-4 space-y-3">
          <div>
            <label className="label" htmlFor="judul">
              Judul
            </label>
            <input id="judul" name="judul" required className="input" placeholder="Contoh: Latihan libur" />
          </div>
          <div>
            <label className="label" htmlFor="isi">
              Isi kabar
            </label>
            <textarea
              id="isi"
              name="isi"
              required
              rows={4}
              className="input resize-y"
              placeholder="Tulis informasi untuk tim."
            />
          </div>
          <div>
            <label className="label" htmlFor="tanggal">
              Tanggal
            </label>
            <input id="tanggal" name="tanggal" type="date" defaultValue={hariIni()} className="input" />
          </div>
          <button type="submit" className="btn">
            Simpan kabar
          </button>
        </form>
      </details>

      {daftar.length === 0 ? (
        <p className="card p-4 text-sm text-muted">Belum ada kabar. Tulis pengumuman pertama di atas.</p>
      ) : (
        <div className="space-y-3">
          {daftar.map((k) => (
            <article key={k.id} className="card p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold">{k.judul}</h3>
                  <p className="text-xs text-muted">{formatTanggal(k.tanggal)}</p>
                </div>
                <form action={hapusKabar}>
                  <input type="hidden" name="id" value={k.id} />
                  <HapusButton label="Hapus" konfirmasi={`Hapus kabar "${k.judul}"?`} />
                </form>
              </div>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink/85">{k.isi}</p>
              <div className="mt-3">
                <TombolBagikanWa teks={teksKabar(k, klub)} />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
