import { NAMA_APLIKASI } from "@/lib/app";
import Link from "next/link";
import { notFound } from "next/navigation";
import { IkonBola, IkonKembali } from "@/components/icons";
import {
  DAFTAR_STATUS,
  LABEL_JENIS,
  LABEL_POSISI,
  LABEL_STATUS,
  getAbsensi,
  getPemain,
  getSatuSesi,
  type StatusHadir,
} from "@/lib/data";
import { PesanBanner } from "@/components/pesan-banner";
import { formatJam, formatTanggal } from "@/lib/format";
import { simpanAbsensi } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: `Isi absensi — ${NAMA_APLIKASI}` };

const WARNA_TERPILIH: Record<StatusHadir, string> = {
  hadir: "peer-checked:border-emerald-500 peer-checked:bg-emerald-500 peer-checked:text-white",
  izin: "peer-checked:border-sky-500 peer-checked:bg-sky-500 peer-checked:text-white",
  sakit: "peer-checked:border-amber-500 peer-checked:bg-amber-500 peer-checked:text-white",
  tanpa_kabar: "peer-checked:border-red-500 peer-checked:bg-red-500 peer-checked:text-white",
};

export default async function HalamanIsiAbsensi({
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

  const pemain = await getPemain();
  const tercatat = await getAbsensi(sesi.id);
  const jumlah = {} as Record<StatusHadir, number>;
  for (const status of DAFTAR_STATUS) {
    jumlah[status] = Object.values(tercatat).filter((s) => s === status).length;
  }

  return (
    <div className="space-y-4">
      <Link href="/absensi" className="tautan-kembali">
        <IkonKembali /> Absensi
      </Link>

      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="judul-halaman">{formatTanggal(sesi.tanggal)}</h2>
          <p className="subjudul">
            {formatJam(sesi.jam)} · {sesi.lokasi}
            {sesi.jenis === "pertandingan" && sesi.lawan ? ` · lawan ${sesi.lawan}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {pemain.length > 0 && Object.keys(tercatat).length === 0 ? (
            <span className="badge bg-amber-50 text-amber-700">Belum disimpan</span>
          ) : null}
          <span className="badge bg-shell text-muted">{LABEL_JENIS[sesi.jenis]}</span>
        </div>
      </div>

      <PesanBanner pesan={pesan} galat={galat} />

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {DAFTAR_STATUS.map((status) => (
          <div key={status} className="card px-3 py-2">
            <p className="text-xs text-muted">{LABEL_STATUS[status]}</p>
            <p className="angka mt-0.5 text-lg font-semibold">{jumlah[status]}</p>
          </div>
        ))}
      </div>

      <form action={simpanAbsensi} className="space-y-4">
        <input type="hidden" name="event_id" value={sesi.id} />

        {pemain.length > 0 ? (
          <p className="rounded-xl border border-line bg-white px-3 py-2 text-xs text-muted">
            Semua pemain otomatis dianggap hadir. Ubah hanya yang izin, sakit, atau tanpa kabar.
          </p>
        ) : null}

        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
            <p className="text-xs font-medium text-muted">Daftar pemain</p>
            <p className="text-xs font-medium text-muted">{pemain.length} orang</p>
          </div>
          {pemain.length === 0 ? (
            <p className="p-4 text-sm text-muted">
              Belum ada pemain di skuad. Tambahkan pemain lebih dulu di halaman Skuad.
            </p>
          ) : (
          <div className="divide-y divide-line">
            {pemain.map((p) => {
              const sekarang = tercatat[p.id];
              return (
                <div key={p.id} className="px-4 py-3">
                  <div className="mb-2 flex items-baseline gap-2">
                    <span className="angka text-xs font-semibold text-muted">{p.nomor}</span>
                    <p className="min-w-0 flex-1 truncate text-sm font-medium">{p.nama}</p>
                    <span className="shrink-0 text-[11px] text-muted">{LABEL_POSISI[p.posisi]}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    {DAFTAR_STATUS.map((status) => (
                      <label key={status} className="cursor-pointer">
                        <input
                          type="radio"
                          name={`p${p.id}`}
                          value={status}
                          defaultChecked={sekarang ? sekarang === status : status === "hadir"}
                          className="peer sr-only"
                        />
                        <span
                          className={`flex min-h-11 items-center justify-center rounded-lg border border-line px-1 py-2 text-center text-xs font-semibold text-muted transition peer-checked:text-white ${WARNA_TERPILIH[status]}`}
                        >
                          {LABEL_STATUS[status]}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          )}
        </div>

        {pemain.length > 0 ? (
          <button type="submit" className="btn">
            Simpan absensi
          </button>
        ) : null}
      </form>

      {sesi.jenis === "pertandingan" ? (
        <Link
          href={`/pertandingan/${sesi.id}`}
          className="flex items-center justify-between rounded-xl border border-line bg-white px-4 py-3 text-sm font-medium hover:bg-shell"
        >
          <span className="flex items-center gap-2">
            <IkonBola className="h-4 w-4 text-brand-600" /> Catat skor dan gol pertandingan ini
          </span>
          <span className="text-muted">›</span>
        </Link>
      ) : null}
    </div>
  );
}
