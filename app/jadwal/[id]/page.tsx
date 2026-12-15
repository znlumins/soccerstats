import Link from "next/link";
import { notFound } from "next/navigation";
import { FormSesi } from "@/components/form-sesi";
import { HapusButton } from "@/components/hapus-button";
import { IkonAbsensi, IkonBola, IkonKembali } from "@/components/icons";
import { LABEL_JENIS, getAbsensi, getGol, getKartu, getKlub, getSatuSesi } from "@/lib/data";
import { formatJam, formatTanggal } from "@/lib/format";
import { teksSesi } from "@/lib/bagikan";
import { PesanBanner } from "@/components/pesan-banner";
import { TombolBagikanWa } from "@/components/tombol-bagikan-wa";
import { hapusSesi, simpanSesi } from "../actions";
import { NAMA_APLIKASI } from "@/lib/app";

export const dynamic = "force-dynamic";
export const metadata = { title: `Ubah jadwal — ${NAMA_APLIKASI}` };

export default async function HalamanUbahSesi({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ pesan?: string; galat?: string }>;
}) {
  const { id } = await params;
  const { pesan, galat } = await searchParams;
  const sesiId = Number(id);
  const sesi = Number.isFinite(sesiId) ? await getSatuSesi(sesiId) : undefined;
  if (!sesi) notFound();

  const klub = await getKlub();
  const jumlahAbsen = Object.keys(await getAbsensi(sesi.id)).length;
  const jumlahGol = sesi.jenis === "pertandingan" ? (await getGol(sesi.id)).length : 0;
  const jumlahKartu = sesi.jenis === "pertandingan" ? (await getKartu(sesi.id)).length : 0;

  return (
    <div className="space-y-4">
      <Link href="/jadwal" className="tautan-kembali">
        <IkonKembali /> Jadwal
      </Link>

      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="judul-halaman">{formatTanggal(sesi.tanggal)}</h2>
          <p className="subjudul">
            {formatJam(sesi.jam)} · {sesi.lokasi}
          </p>
        </div>
        <span className="badge bg-shell text-muted">{LABEL_JENIS[sesi.jenis]}</span>
      </div>

      <PesanBanner pesan={pesan} galat={galat} />

      <TombolBagikanWa teks={teksSesi(sesi, klub)} />

      {sesi.catatan ? (
        <section className="card p-4">
          <h3 className="panel-judul">Catatan sesi</h3>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink/85">
            {sesi.catatan}
          </p>
        </section>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="card p-4">
          <p className="text-xs text-muted">Absensi</p>
          <p className="angka mt-1 text-xl font-semibold">{jumlahAbsen} pemain</p>
          <p className="text-xs text-muted">sudah dicatat</p>
          <Link href={`/absensi/${sesi.id}`} className="btn-kecil mt-3">
            <IkonAbsensi className="h-4 w-4" /> Isi absensi
          </Link>
        </div>
        {sesi.jenis === "pertandingan" ? (
          <div className="card p-4">
            <p className="text-xs text-muted">Pertandingan</p>
            <p className="mt-1 text-sm font-semibold">
              {jumlahGol} gol · {jumlahKartu} kartu
            </p>
            <p className="text-xs text-muted">Lawan: {sesi.lawan || "belum ditentukan"}</p>
            <Link href={`/pertandingan/${sesi.id}`} className="btn-kecil mt-3">
              <IkonBola className="h-4 w-4" /> Catat skor
            </Link>
          </div>
        ) : null}
      </div>

      <div className="card p-4">
        <h3 className="panel-judul mb-3">Ubah jadwal</h3>
        <FormSesi action={simpanSesi} sesi={sesi} />
      </div>

      <form action={hapusSesi} className="card space-y-2 border-red-100 p-4">
        <input type="hidden" name="id" value={sesi.id} />
        <p className="text-sm font-semibold">Hapus sesi</p>
        <p className="text-xs text-muted">Absensi, gol, dan kartu pada sesi ini ikut terhapus.</p>
        <HapusButton label="Hapus sesi" konfirmasi="Hapus sesi ini beserta absensinya?" />
      </form>
    </div>
  );
}
