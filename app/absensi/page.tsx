import { NAMA_APLIKASI } from "@/lib/app";
import Link from "next/link";
import { IkonPanah } from "@/components/icons";
import {
  LABEL_JENIS,
  getDaftarMusim,
  getRekapKehadiran,
  getRekapPerPemain,
  getSesiRingkas,
} from "@/lib/data";
import { FilterMusim } from "@/components/filter-musim";
import { PesanBanner } from "@/components/pesan-banner";
import { formatTanggal, hariIni, persen } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: `Absensi — ${NAMA_APLIKASI}` };

export default async function HalamanAbsensi({
  searchParams,
}: {
  searchParams: Promise<{ pesan?: string; galat?: string; lihat?: string; musim?: string }>;
}) {
  const { pesan, galat, lihat, musim } = await searchParams;
  const tab = lihat === "pemain" ? "pemain" : "sesi";
  const sesi0 = await getSesiRingkas();
  const daftarMusim = await getDaftarMusim();
  const sesi = musim ? sesi0.filter((s) => (s.musim || "") === musim) : sesi0;
  const rekap = await getRekapKehadiran();
  const perPemain = await getRekapPerPemain();
  const sesiTercatat = sesi.filter((s) => s.tercatat > 0);
  const belumTercatat = sesi.filter((s) => s.tercatat === 0);
  const persenTim = persen(rekap.hadir, rekap.total);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="judul-halaman">Absensi</h2>
        <p className="subjudul">
          {rekap.sesi} sesi tercatat · {sesi.filter((s) => s.tanggal >= hariIni()).length} sesi akan
          datang.
        </p>
      </div>

      <PesanBanner pesan={pesan} galat={galat} />

      <FilterMusim musim={musim} daftarMusim={daftarMusim} lihat={tab} />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="card p-4 sm:col-span-2">
          <div className="flex items-center justify-between">
            <p className="panel-judul">Kehadiran tim</p>
            <span className="badge bg-brand-50 text-brand-700">{persenTim}%</span>
          </div>
          <div className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-line">
            <div className="bg-emerald-500" style={{ width: `${persenTim}%` }} />
            <div className="bg-sky-400" style={{ width: `${persen(rekap.izin, rekap.total)}%` }} />
            <div className="bg-amber-400" style={{ width: `${persen(rekap.sakit, rekap.total)}%` }} />
            <div className="bg-red-400" style={{ width: `${persen(rekap.tanpaKabar, rekap.total)}%` }} />
          </div>
          <p className="mt-2 text-xs text-muted">
            {rekap.hadir} hadir · {rekap.izin} izin · {rekap.sakit} sakit · {rekap.tanpaKabar} tanpa
            kabar, dari {rekap.total} catatan.
          </p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-muted">Belum diisi</p>
          <p className="angka mt-1 text-2xl font-semibold">{belumTercatat.length} sesi</p>
          <p className="text-xs text-muted">dari {sesi.length} sesi di jadwal</p>
        </div>
      </div>

      <div className="inline-flex rounded-xl border border-line bg-white p-1">
        {[
          { key: "sesi", label: "Per sesi", href: "/absensi" },
          { key: "pemain", label: "Per pemain", href: "/absensi?lihat=pemain" },
        ].map((item) => (
          <Link
            key={item.key}
            href={item.href}
            className={`flex min-h-10 items-center rounded-lg px-3 py-2 text-sm font-medium transition ${
              tab === item.key ? "bg-ink text-white" : "text-muted hover:text-ink"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>

      {tab === "sesi" ? (
        <div className="space-y-4">
          <section className="card overflow-hidden">
            <div className="border-b border-line px-4 py-2.5">
              <p className="text-xs font-medium text-muted">Sesi yang sudah punya catatan</p>
            </div>
            {sesiTercatat.length === 0 ? (
              <p className="p-4 text-sm text-muted">Belum ada absensi yang diisi.</p>
            ) : (
              <ul className="divide-y divide-line">
                {sesiTercatat.map((s) => {
                  const p = persen(s.hadir, s.tercatat);
                  return (
                    <li key={s.id}>
                      <Link href={`/absensi/${s.id}`} className="baris-tabel hover:bg-shell">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{formatTanggal(s.tanggal)}</p>
                          <p className="truncate text-xs text-muted">
                            {LABEL_JENIS[s.jenis]} · {s.lokasi}
                            {s.jenis === "pertandingan" && s.lawan ? ` · ${s.lawan}` : ""}
                          </p>
                          <span className="mt-1.5 block h-1.5 w-full max-w-[220px] overflow-hidden rounded-full bg-line">
                            <span
                              className="block h-full rounded-full bg-emerald-500"
                              style={{ width: `${p}%` }}
                            />
                          </span>
                        </div>
                        <span className="angka shrink-0 text-right text-sm font-semibold">
                          {s.hadir}/{s.tercatat}
                        </span>
                        <IkonPanah className="h-4 w-4 shrink-0 text-muted" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {belumTercatat.length > 0 ? (
            <section className="card overflow-hidden">
              <div className="border-b border-line px-4 py-2.5">
                <p className="text-xs font-medium text-muted">Belum diisi</p>
              </div>
              <ul className="divide-y divide-line">
                {belumTercatat.map((s) => (
                  <li key={s.id}>
                    <Link href={`/absensi/${s.id}`} className="baris-tabel hover:bg-shell">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{formatTanggal(s.tanggal)}</p>
                        <p className="truncate text-xs text-muted">
                          {LABEL_JENIS[s.jenis]} · {s.lokasi}
                        </p>
                      </div>
                      <span className="badge shrink-0 bg-brand-50 text-brand-700">Isi</span>
                      <IkonPanah className="h-4 w-4 shrink-0 text-muted" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      ) : (
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
            <p className="text-xs font-medium text-muted">Rekap per pemain</p>
            <p className="text-xs font-medium text-muted">Hadir / sesi</p>
          </div>
          <ul className="divide-y divide-line">
            {perPemain.map((p) => {
              const pct = persen(p.hadir, p.tercatat);
              return (
                <li key={p.id} className="baris-tabel">
                  <span className="angka flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-shell text-xs font-semibold">
                    {p.nomor}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{p.nama}</p>
                    <span className="mt-1.5 block h-1.5 w-full overflow-hidden rounded-full bg-line">
                      <span
                        className="block h-full rounded-full bg-emerald-500"
                        style={{ width: `${pct}%` }}
                      />
                    </span>
                  </div>
                  <span className="angka shrink-0 text-sm font-semibold">
                    {p.hadir}/{p.tercatat}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
