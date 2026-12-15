import {
  getGaleri,
  getJumlahKabar,
  getKlub,
  getPemain,
  getSesiRingkas,
} from "@/lib/data";
import { PesanBanner } from "@/components/pesan-banner";
import { simpanInfoKlub } from "./actions";
import { NAMA_APLIKASI } from "@/lib/app";

export const dynamic = "force-dynamic";
export const metadata = { title: `Info Klub — ${NAMA_APLIKASI}` };

export default async function HalamanInfo({
  searchParams,
}: {
  searchParams: Promise<{ pesan?: string; galat?: string }>;
}) {
  const { pesan, galat } = await searchParams;
  const klub = await getKlub();
  const jumlah = {
    pemain: (await getPemain()).length,
    sesi: (await getSesiRingkas()).length,
    kabar: await getJumlahKabar(),
    foto: (await getGaleri()).length,
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="judul-halaman">Info Klub</h2>
        <p className="subjudul">Nama klub, pelatih, dan kota.</p>
      </div>

      <PesanBanner pesan={pesan} galat={galat} />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Pemain", nilai: jumlah.pemain },
          { label: "Sesi", nilai: jumlah.sesi },
          { label: "Kabar", nilai: jumlah.kabar },
          { label: "Foto", nilai: jumlah.foto },
        ].map((s) => (
          <div key={s.label} className="card p-4">
            <p className="text-xs text-muted">{s.label}</p>
            <p className="angka mt-1 text-2xl font-semibold">{s.nilai}</p>
          </div>
        ))}
      </div>

      <form action={simpanInfoKlub} className="card p-4">
        <h3 className="panel-judul">Data klub</h3>
        <div className="mt-3 max-w-md space-y-3">
        <div>
          <label className="label" htmlFor="nama">
            Nama klub
          </label>
          <input id="nama" name="nama" required defaultValue={klub.nama} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="pelatih">
            Nama pelatih
          </label>
          <input id="pelatih" name="pelatih" required defaultValue={klub.pelatih} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="kota">
            Kota
          </label>
          <input id="kota" name="kota" defaultValue={klub.kota} className="input" />
        </div>
        <button type="submit" className="btn">
          Simpan info klub
        </button>
        </div>
      </form>

      <section className="card space-y-3 p-4">
        <h3 className="panel-judul">Cadangan &amp; Ekspor Data</h3>
        <p className="text-sm leading-relaxed text-muted">
          Unduh salinan database untuk disimpan di tempat aman, atau ekspor rekap pemain ke Excel.
        </p>
        <div className="flex flex-wrap gap-2">
          <a href="/api/cadangan" className="btn-kecil">
            Unduh cadangan database
          </a>
          <a href="/api/ekspor" className="btn-kecil">
            Ekspor rekap pemain (.csv)
          </a>
        </div>
        <p className="text-xs text-muted">
          Simpan berkas cadangan di luar folder aplikasi. Isinya JSON saat aplikasi memakai Postgres, dan berkas .db saat memakai SQLite.
        </p>
      </section>

      <section className="card space-y-2 p-4">
        <h3 className="panel-judul">Catatan data pribadi</h3>
        <p className="text-sm leading-relaxed text-muted">
          Aplikasi ini menyimpan nama, tanggal lahir, dan nomor HP pemain. Untuk pemain di bawah umur,
          mintakan izin orang tua sebelum mencatat nomor HP. Data hanya tersimpan di komputer ini dan
          tidak dikirim ke mana pun.
        </p>
      </section>
    </div>
  );
}
