import Link from "next/link";
import { FormPemain } from "@/components/form-pemain";
import { DaftarSkuad } from "@/components/daftar-skuad";
import { IkonPanah, IkonPlus } from "@/components/icons";
import { getPemain } from "@/lib/data";
import { PesanBanner } from "@/components/pesan-banner";
import { simpanPemain } from "./actions";
import { NAMA_APLIKASI } from "@/lib/app";

export const dynamic = "force-dynamic";
export const metadata = { title: `Skuad — ${NAMA_APLIKASI}` };

export default async function HalamanSkuad({
  searchParams,
}: {
  searchParams: Promise<{ pesan?: string; galat?: string }>;
}) {
  const { pesan, galat } = await searchParams;
  const pemain = await getPemain();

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

      <PesanBanner pesan={pesan} galat={galat} />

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
        <DaftarSkuad pemain={pemain} />
      )}

      <p className="text-xs text-muted">
        Ketuk pemain untuk mengubah data, menelepon, atau menghapus pemain.
      </p>
    </div>
  );
}
