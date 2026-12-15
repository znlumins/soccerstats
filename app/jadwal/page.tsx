import Link from "next/link";
import { FormSesi } from "@/components/form-sesi";
import { IkonPanah, IkonPlus } from "@/components/icons";
import { LABEL_JENIS, getDaftarMusim, getSesiRingkas, type SesiRingkas } from "@/lib/data";
import { FilterMusim } from "@/components/filter-musim";
import { formatJam, formatTanggal, hariIni } from "@/lib/format";
import { PesanBanner } from "@/components/pesan-banner";
import { simpanSesi } from "./actions";
import { NAMA_APLIKASI } from "@/lib/app";

export const dynamic = "force-dynamic";
export const metadata = { title: `Jadwal — ${NAMA_APLIKASI}` };

function BarisSesi({ sesi }: { sesi: SesiRingkas }) {
  return (
    <li>
      <Link href={`/jadwal/${sesi.id}`} className="baris-tabel hover:bg-shell">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
            sesi.jenis === "pertandingan" ? "bg-brand-50 text-brand-600" : "bg-sky-50 text-sky-600"
          }`}
        >
          <span className="angka text-[11px] font-bold">{sesi.tanggal.slice(8, 10)}</span>
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="text-sm font-semibold">{formatTanggal(sesi.tanggal)}</p>
            <span
              className={`badge shrink-0 ${
                sesi.jenis === "pertandingan"
                  ? "bg-brand-50 text-brand-700"
                  : "bg-sky-50 text-sky-700"
              }`}
            >
              {LABEL_JENIS[sesi.jenis]}
            </span>
          </div>
          <p className="mt-0.5 line-clamp-2 text-xs text-muted">
            {formatJam(sesi.jam)} · {sesi.lokasi}
            {sesi.jenis === "pertandingan" ? ` · lawan ${sesi.lawan || "belum ditentukan"}` : ""}
          </p>
        </div>
        <IkonPanah className="h-4 w-4 shrink-0 text-muted" />
      </Link>
    </li>
  );
}

export default async function HalamanJadwal({
  searchParams,
}: {
  searchParams: Promise<{ pesan?: string; galat?: string; lihat?: string; musim?: string }>;
}) {
  const { pesan, galat, lihat, musim } = await searchParams;
  const tab = lihat === "lewat" ? "lewat" : "akan";
  const semua0 = await getSesiRingkas();
  const daftarMusim = await getDaftarMusim();
  const semua = musim ? semua0.filter((s) => (s.musim || "") === musim) : semua0;
  const akanDatang = [...semua]
    .filter((s) => s.tanggal >= hariIni())
    .sort((a, b) => (a.tanggal + a.jam).localeCompare(b.tanggal + b.jam));
  const sudahLewat = semua.filter((s) => s.tanggal < hariIni());
  const daftar = tab === "lewat" ? sudahLewat : akanDatang;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="judul-halaman">Jadwal</h2>
        <p className="subjudul">
          {akanDatang.length} sesi akan datang · {sudahLewat.length} sudah lewat.
        </p>
      </div>

      <PesanBanner pesan={pesan} galat={galat} />

      <FilterMusim musim={musim} daftarMusim={daftarMusim} lihat={tab} />

      <details className="card p-4">
        <summary className="buka">
          <IkonPlus /> Tambah latihan atau pertandingan
        </summary>
        <div className="mt-4">
          <FormSesi action={simpanSesi} />
        </div>
      </details>

      <div className="inline-flex rounded-xl border border-line bg-white p-1">
        {[
          { key: "akan", label: `Akan datang (${akanDatang.length})` },
          { key: "lewat", label: `Sudah lewat (${sudahLewat.length})` },
        ].map((item) => (
          <Link
            key={item.key}
            href={item.key === "akan" ? "/jadwal" : "/jadwal?lihat=lewat"}
            className={`flex min-h-10 items-center rounded-lg px-3 py-2 text-sm font-medium transition ${
              tab === item.key ? "bg-ink text-white" : "text-muted hover:text-ink"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>

      {daftar.length === 0 ? (
        <p className="card p-4 text-sm text-muted">
          {tab === "lewat" ? "Belum ada sesi yang lewat." : "Belum ada sesi yang akan datang."}
        </p>
      ) : (
        <div className="card overflow-hidden">
          <ul className="divide-y divide-line">
            {daftar.map((s) => (
              <BarisSesi key={s.id} sesi={s} />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
