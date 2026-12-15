import Link from "next/link";
import { notFound } from "next/navigation";
import { FormPemain } from "@/components/form-pemain";
import { HapusButton } from "@/components/hapus-button";
import { IkonKembali, IkonTelepon } from "@/components/icons";
import { LABEL_POSISI, getRekapPerPemain, getSatuPemain } from "@/lib/data";
import { formatTanggalPendek, umur } from "@/lib/format";
import { PesanBanner } from "@/components/pesan-banner";
import { hapusPemain, simpanPemain } from "../actions";
import { NAMA_APLIKASI } from "@/lib/app";

export const dynamic = "force-dynamic";
export const metadata = { title: `Ubah pemain — ${NAMA_APLIKASI}` };

export default async function HalamanUbahPemain({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ pesan?: string; galat?: string }>;
}) {
  const { id } = await params;
  const { pesan, galat } = await searchParams;
  const pemainId = Number(id);
  const pemain = Number.isFinite(pemainId) ? await getSatuPemain(pemainId) : undefined;
  if (!pemain) notFound();

  const rekap = (await getRekapPerPemain()).find((r) => r.id === pemain.id);
  const usia = umur(pemain.tanggal_lahir);
  const nomorTelepon = pemain.telepon.replace(/[^0-9+]/g, "");
  const nomorWa = nomorTelepon.replace(/^\+/, "").replace(/^0/, "62");

  return (
    <div className="space-y-4">
      <Link href="/skuad" className="tautan-kembali">
        <IkonKembali /> Skuad
      </Link>

      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="judul-halaman">{pemain.nama}</h2>
          <p className="subjudul">
            {LABEL_POSISI[pemain.posisi]} · nomor {pemain.nomor}
          </p>
        </div>
        <span className="badge bg-brand-50 text-brand-700">
          {rekap ? `${rekap.hadir}/${rekap.tercatat} sesi hadir` : "Belum ada catatan"}
        </span>
      </div>

      <PesanBanner pesan={pesan} galat={galat} />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="card p-4">
          <p className="text-xs text-muted">Umur</p>
          <p className="angka mt-1 text-xl font-semibold">{usia !== null ? `${usia} tahun` : "—"}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-muted">Tanggal lahir</p>
          <p className="mt-1 text-sm font-semibold">
            {pemain.tanggal_lahir ? formatTanggalPendek(pemain.tanggal_lahir) : "Belum diisi"}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-muted">Nomor HP</p>
          <p className="mt-1 text-sm font-semibold">{pemain.telepon || "Belum diisi"}</p>
        </div>
      </div>

      {nomorTelepon ? (
        <div className="flex flex-wrap gap-2">
          <a href={`tel:${nomorTelepon}`} className="btn-kecil">
            <IkonTelepon /> Telepon
          </a>
          <a
            href={`https://wa.me/${nomorWa}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-kecil"
          >
            WhatsApp
          </a>
        </div>
      ) : null}

      {pemain.catatan ? (
        <section className="card p-4">
          <h3 className="panel-judul">Catatan pelatih</h3>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink/85">
            {pemain.catatan}
          </p>
        </section>
      ) : null}

      <div className="card p-4">
        <h3 className="panel-judul mb-3">Ubah data pemain</h3>
        <FormPemain action={simpanPemain} pemain={pemain} />
      </div>

      <form action={hapusPemain} className="card space-y-2 border-red-100 p-4">
        <input type="hidden" name="id" value={pemain.id} />
        <p className="text-sm font-semibold">Hapus pemain</p>
        <p className="text-xs text-muted">
          Data absensi, gol, dan kartu pemain ini ikut terhapus.
        </p>
        <HapusButton label="Hapus pemain" konfirmasi={`Hapus ${pemain.nama} dari skuad?`} />
      </form>
    </div>
  );
}
