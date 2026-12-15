import Link from "next/link";
import { StatCard } from "@/components/stat-card";
import { IkonPanah } from "@/components/icons";
import { LABEL_POSISI, getStatistikPemain } from "@/lib/data";
import { persen } from "@/lib/format";
import { NAMA_APLIKASI } from "@/lib/app";

export const dynamic = "force-dynamic";
export const metadata = { title: `Statistik — ${NAMA_APLIKASI}` };

export default async function HalamanStatistik() {
  const pemain = await getStatistikPemain();
  const totalGol = pemain.reduce((n, p) => n + p.gol, 0);
  const totalKuning = pemain.reduce((n, p) => n + p.kuning, 0);
  const totalMerah = pemain.reduce((n, p) => n + p.merah, 0);
  const totalHadir = pemain.reduce((n, p) => n + p.hadir, 0);
  const totalCatatan = pemain.reduce((n, p) => n + p.tercatat, 0);

  const topSkor = pemain.filter((p) => p.gol > 0);
  const pemainKartu = [...pemain]
    .filter((p) => p.kuning + p.merah > 0)
    .sort((a, b) => b.merah - a.merah || b.kuning - a.kuning);
  // Urutkan kehadiran menurut persentase, bukan menurut gol.
  const pemainHadir = [...pemain].sort(
    (a, b) =>
      b.hadir / (b.tercatat || 1) - a.hadir / (a.tercatat || 1) || a.nomor - b.nomor,
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="judul-halaman">Statistik</h2>
          <p className="subjudul">Dihitung dari catatan gol, kartu, dan absensi.</p>
        </div>
        <a href="/api/ekspor" className="btn-kecil">Unduh CSV</a>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Total gol" nilai={`${totalGol}`} catatan={`${topSkor.length} pemain pernah mencetak gol`} />
        <StatCard label="Kartu" nilai={`${totalKuning + totalMerah}`} catatan={`${totalKuning} kuning · ${totalMerah} merah`} />
        <StatCard
          label="Kehadiran"
          nilai={`${persen(totalHadir, totalCatatan)}%`}
          catatan={`${totalHadir} hadir dari ${totalCatatan} catatan`}
        />
      </div>

      <section className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
          <p className="text-xs font-medium text-muted">Pencetak gol</p>
          <p className="text-xs font-medium text-muted">Gol</p>
        </div>
        {topSkor.length === 0 ? (
          <p className="p-4 text-sm text-muted">
            Belum ada gol tercatat. Isi lewat halaman detail pertandingan.
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {topSkor.map((p, i) => (
              <li key={p.id} className="baris-tabel">
                <span className="angka w-5 shrink-0 text-xs font-semibold text-muted">{i + 1}</span>
                <span className="angka flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-shell text-xs font-semibold">
                  {p.nomor}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{p.nama}</p>
                  <p className="text-[11px] text-muted">{LABEL_POSISI[p.posisi]}</p>
                </div>
                <span className="angka text-sm font-semibold">{p.gol}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid items-start gap-3 lg:grid-cols-2">
        <section className="card overflow-hidden">
          <div className="border-b border-line px-4 py-2.5">
            <p className="text-xs font-medium text-muted">Kartu</p>
          </div>
          {pemainKartu.length === 0 ? (
            <p className="p-4 text-sm text-muted">Belum ada kartu tercatat.</p>
          ) : (
            <ul className="divide-y divide-line">
              {pemainKartu.map((p) => (
                <li key={p.id} className="baris-tabel">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{p.nama}</p>
                    <p className="text-[11px] text-muted">{LABEL_POSISI[p.posisi]}</p>
                  </div>
                  <span className="flex shrink-0 items-center gap-1 text-xs text-muted">
                    <span className="h-2.5 w-2 rounded-[2px] bg-amber-400" /> {p.kuning}
                  </span>
                  <span className="flex shrink-0 items-center gap-1 text-xs text-muted">
                    <span className="h-2.5 w-2 rounded-[2px] bg-red-500" /> {p.merah}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
            <p className="text-xs font-medium text-muted">Kehadiran per pemain</p>
            <Link
              href="/absensi?lihat=pemain"
              className="flex items-center gap-1 py-2.5 -my-2.5 text-xs font-semibold text-brand-700"
            >
              Detail <IkonPanah className="h-3.5 w-3.5" />
            </Link>
          </div>
          {pemainHadir.length === 0 ? (
            <p className="p-4 text-sm text-muted">
              Belum ada pemain di skuad. Tambahkan pemain lebih dulu.
            </p>
          ) : (
          <ul className="divide-y divide-line">
            {pemainHadir.map((p) => (
              <li key={p.id} className="baris-tabel">
                <span className="angka flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-shell text-xs font-semibold">
                  {p.nomor}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{p.nama}</p>
                  <span className="mt-1.5 block h-1.5 w-full overflow-hidden rounded-full bg-line">
                    <span
                      className="block h-full rounded-full bg-emerald-500"
                      style={{ width: `${persen(p.hadir, p.tercatat)}%` }}
                    />
                  </span>
                </div>
                <span className="angka shrink-0 text-sm font-semibold">
                  {p.hadir}/{p.tercatat}
                </span>
              </li>
            ))}
          </ul>
          )}
        </section>
      </div>
    </div>
  );
}
