import Link from "next/link";
import { IkonPanah, IkonPlus } from "@/components/icons";
import { getDaftarMusim, getKlub, getPertandingan, getRekapTanding } from "@/lib/data";
import { FilterMusim } from "@/components/filter-musim";
import { PesanBanner } from "@/components/pesan-banner";
import { formatJam, formatTanggal } from "@/lib/format";
import { NAMA_APLIKASI } from "@/lib/app";

export const dynamic = "force-dynamic";
export const metadata = { title: `Pertandingan — ${NAMA_APLIKASI}` };

export default async function HalamanPertandingan({
  searchParams,
}: {
  searchParams: Promise<{ pesan?: string; galat?: string; musim?: string }>;
}) {
  const { pesan, galat, musim } = await searchParams;
  const klub = await getKlub();
  const semua = await getPertandingan();
  const daftarMusim = await getDaftarMusim();
  const tanding = musim ? semua.filter((t) => (t.musim || "") === musim) : semua;
  const rekap = await getRekapTanding();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="judul-halaman">Pertandingan</h2>
          <p className="subjudul">{tanding.length} laga tercatat.</p>
        </div>
        <Link href="/jadwal" className="btn-kecil">
          <IkonPlus /> Tambah lewat Jadwal
        </Link>
      </div>

      <PesanBanner pesan={pesan} galat={galat} />

      <FilterMusim musim={musim} daftarMusim={daftarMusim} />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Main", nilai: rekap.main, warna: "text-ink" },
          { label: "Menang", nilai: rekap.menang, warna: "text-emerald-600" },
          { label: "Seri", nilai: rekap.seri, warna: "text-amber-600" },
          { label: "Kalah", nilai: rekap.kalah, warna: "text-red-600" },
        ].map((s) => (
          <div key={s.label} className="card p-4">
            <p className="text-xs text-muted">{s.label}</p>
            <p className={`angka mt-1 text-2xl font-semibold ${s.warna}`}>{s.nilai}</p>
          </div>
        ))}
      </div>

      <div className="card flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <div>
          <p className="text-xs text-muted">Selisih gol</p>
          <p className="angka mt-0.5 text-lg font-semibold">
            {rekap.selisih > 0 ? `+${rekap.selisih}` : rekap.selisih}
          </p>
        </div>
        <p className="text-xs text-muted sm:max-w-[60%] sm:text-right">
          Rekap {klub.nama} dari pertandingan yang skornya sudah diisi.
        </p>
      </div>

      <section className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
          <p className="text-xs font-medium text-muted">Daftar laga</p>
          <p className="text-xs font-medium text-muted">{klub.nama}</p>
        </div>

        {tanding.length === 0 ? (
          <p className="p-4 text-sm text-muted">
            Belum ada pertandingan. Tambahkan lewat menu Jadwal dengan jenis Pertandingan.
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {tanding.map((laga) => {
              const selesai = laga.skor_kita !== null && laga.skor_lawan !== null;
              const menang = selesai && (laga.skor_kita ?? 0) > (laga.skor_lawan ?? 0);
              const seri = selesai && laga.skor_kita === laga.skor_lawan;
              return (
                <li key={laga.id}>
                  <Link href={`/pertandingan/${laga.id}`} className="baris-tabel hover:bg-shell">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold leading-snug">
                        {klub.nama} vs {laga.lawan || "lawan"}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {formatTanggal(laga.tanggal)} · {formatJam(laga.jam)}
                      </p>
                      <p className="truncate text-[11px] text-muted">{laga.lokasi}</p>
                      <span
                        className={`badge mt-1.5 ${
                          selesai
                            ? menang
                              ? "bg-emerald-50 text-emerald-700"
                              : seri
                                ? "bg-amber-50 text-amber-700"
                                : "bg-red-50 text-red-600"
                            : "bg-shell text-muted"
                        }`}
                      >
                        {selesai ? (menang ? "Menang" : seri ? "Seri" : "Kalah") : "Belum ada skor"}
                      </span>
                    </div>
                    {selesai ? (
                      <p className="skor shrink-0 text-xl">
                        {laga.skor_kita} – {laga.skor_lawan}
                      </p>
                    ) : null}
                    <IkonPanah className="h-4 w-4 shrink-0 text-muted" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
