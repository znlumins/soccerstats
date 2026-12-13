import Link from "next/link";
import { FormPemain } from "@/components/form-pemain";
import { IkonPanah, IkonPlus } from "@/components/icons";
import { LABEL_POSISI, getPemain, type Posisi } from "@/lib/data";
import { umur } from "@/lib/format";
import { simpanPemain } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Skuad — Klub Kita" };

const WARNA_LENCANA: Record<Posisi, string> = {
  kiper: "bg-sky-50 text-sky-700",
  bek: "bg-emerald-50 text-emerald-700",
  tengah: "bg-brand-50 text-brand-700",
  penyerang: "bg-violet-50 text-violet-700",
};

export default async function HalamanSkuad({
  searchParams,
}: {
  searchParams: Promise<{ pesan?: string; galat?: string }>;
}) {
  const { pesan, galat } = await searchParams;
  const pemain = getPemain();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="judul-halaman">Skuad</h2>
          <p className="subjudul">{pemain.length} pemain terdaftar.</p>
        </div>
        <Link href="/absensi" className="btn-kecil">
          Rekap kehadiran <IkonPanah />
        </Link>
      </div>

      {pesan ? <p className="pesan">{pesan}</p> : null}
      {galat ? <p className="pesan-galat">{galat}</p> : null}

      <details className="card p-4">
        <summary className="buka">
          <IkonPlus /> Tambah pemain
        </summary>
        <div className="mt-4">
          <FormPemain action={simpanPemain} />
        </div>
      </details>

      {pemain.length === 0 ? (
        <p className="card p-4 text-sm text-muted">Belum ada pemain. Tambah pemain pertama di atas.</p>
      ) : (
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
            <p className="text-xs font-medium text-muted">Daftar pemain</p>
            <p className="text-xs font-medium text-muted">{pemain.length} orang</p>
          </div>
          <ul className="divide-y divide-line">
            {pemain.map((p) => {
              const usia = umur(p.tanggal_lahir);
              return (
                <li key={p.id}>
                  <Link href={`/skuad/${p.id}`} className="baris-tabel hover:bg-shell">
                    <span className="angka flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-shell text-xs font-semibold text-ink">
                      {p.nomor}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{p.nama}</p>
                      <p className="text-xs text-muted">
                        {usia !== null ? `${usia} tahun` : "Umur belum diisi"}
                      </p>
                      {p.telepon ? (
                        <p className="angka truncate text-xs text-muted">{p.telepon}</p>
                      ) : null}
                    </div>
                    <span className={`badge shrink-0 ${WARNA_LENCANA[p.posisi]}`}>
                      {LABEL_POSISI[p.posisi]}
                    </span>
                    <IkonPanah className="h-4 w-4 shrink-0 text-muted" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <p className="text-xs text-muted">
        Ketuk pemain untuk mengubah data, menelepon, atau menghapus pemain.
      </p>
    </div>
  );
}
