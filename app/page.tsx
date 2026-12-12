import Link from "next/link";
import { StatCard } from "@/components/stat-card";
import { IkonPanah, IkonPlus } from "@/components/icons";
import {
  DAFTAR_POSISI,
  LABEL_JENIS,
  LABEL_POSISI,
  getGol,
  getKabar,
  getKartu,
  getKlub,
  getPemain,
  getPertandinganTerakhir,
  getRekapKehadiran,
  getRekapTanding,
  getSesiBerikutnya,
  getSesiRingkas,
  type Posisi,
} from "@/lib/data";
import { formatJam, formatTanggal, hariIni, persen } from "@/lib/format";

export const dynamic = "force-dynamic";

const WARNA_BATANG: Record<Posisi, string> = {
  kiper: "bg-sky-500",
  bek: "bg-emerald-500",
  tengah: "bg-brand-500",
  penyerang: "bg-violet-500",
};

function sisaHari(tanggal: string) {
  const selisih = Math.round(
    (Date.parse(`${tanggal}T00:00:00Z`) - Date.parse(`${hariIni()}T00:00:00Z`)) / 86400000,
  );
  if (selisih === 0) return "Hari ini";
  if (selisih === 1) return "Besok";
  return `${selisih} hari lagi`;
}

export default function Dasbor() {
  const klub = getKlub();
  const pemain = getPemain();
  const sesiBerikutnya = getSesiBerikutnya();
  const kehadiran = getRekapKehadiran();
  const tanding = getRekapTanding();
  const terakhir = getPertandinganTerakhir();
  const golTerakhir = terakhir ? getGol(terakhir.id) : [];
  const kartuTerakhir = terakhir ? getKartu(terakhir.id) : [];
  const kabar = getKabar(2);

  const persenHadir = persen(kehadiran.hadir, kehadiran.total);
  // getSesiRingkas() mengurutkan dari yang terbaru, jadi balik untuk grafik kiri-ke-kanan.
  const sesiTercatat = getSesiRingkas().filter((s) => s.tercatat > 0).reverse();
  const hasilTanding = `${tanding.menang}–${tanding.seri}–${tanding.kalah}`;

  const jumlahPosisi = (posisi: Posisi) => pemain.filter((p) => p.posisi === posisi).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="judul-halaman">Dasbor</h2>
          <p className="subjudul">Ringkasan tim per {formatTanggal(hariIni())}.</p>
        </div>
        <Link href="/absensi" className="btn-kecil">
          Isi absensi <IkonPanah />
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          label="Kehadiran tim"
          nilai={`${persenHadir}%`}
          catatan={`${kehadiran.hadir} hadir dari ${kehadiran.total} catatan`}
        >
          {sesiTercatat.length === 0 ? (
            <p className="text-xs text-muted">Belum ada sesi tercatat.</p>
          ) : (
            <div className="flex items-end gap-2">
              {sesiTercatat.slice(-5).map((s) => {
                const p = persen(s.hadir, s.tercatat);
                return (
                  <div key={s.id} className="flex w-8 flex-col items-center gap-1">
                    <div className="flex h-12 w-6 items-end rounded bg-shell">
                      <div className="w-full rounded bg-brand-500" style={{ height: `${p}%` }} />
                    </div>
                    <span className="angka text-[9px] text-muted">{s.tanggal.slice(8, 10)}</span>
                  </div>
                );
              })}
              <span className="ml-1 self-end pb-4 text-[10px] text-muted">% hadir</span>
            </div>
          )}
        </StatCard>
        <StatCard
          label="Rekor pertandingan"
          nilai={hasilTanding}
          catatan={`${tanding.main} laga · selisih gol ${tanding.selisih > 0 ? "+" : ""}${tanding.selisih}`}
        >
          <div className="flex h-2 overflow-hidden rounded-full bg-shell">
            <div className="bg-emerald-500" style={{ width: `${persen(tanding.menang, tanding.main || 1)}%` }} />
            <div className="bg-amber-400" style={{ width: `${persen(tanding.seri, tanding.main || 1)}%` }} />
            <div className="bg-red-400" style={{ width: `${persen(tanding.kalah, tanding.main || 1)}%` }} />
          </div>
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-muted">
            <span>Menang {tanding.menang}</span>
            <span>Seri {tanding.seri}</span>
            <span>Kalah {tanding.kalah}</span>
          </div>
        </StatCard>
        <StatCard label="Skuad" nilai={`${pemain.length} pemain`} catatan="Susunan per posisi">
          <div className="flex h-2 overflow-hidden rounded-full bg-shell">
            {DAFTAR_POSISI.map((pos) => (
              <div
                key={pos}
                className={WARNA_BATANG[pos]}
                style={{ width: `${persen(jumlahPosisi(pos), pemain.length || 1)}%` }}
              />
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-muted">
            {DAFTAR_POSISI.map((pos) => (
              <span key={pos} className="flex items-center gap-1">
                <span className={`h-1.5 w-1.5 rounded-full ${WARNA_BATANG[pos]}`} />
                {LABEL_POSISI[pos]} {jumlahPosisi(pos)}
              </span>
            ))}
          </div>
        </StatCard>
      </div>

      <div className="grid items-start gap-3 lg:grid-cols-5">
        <section className="card p-4 lg:col-span-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className="panel-judul">Sesi berikutnya</h3>
            {sesiBerikutnya ? (
              <div className="flex items-center gap-1.5">
                <span className="badge bg-brand-50 text-brand-700">
                  {sisaHari(sesiBerikutnya.tanggal)}
                </span>
                <span className="badge bg-shell text-muted">{LABEL_JENIS[sesiBerikutnya.jenis]}</span>
              </div>
            ) : null}
          </div>

          {sesiBerikutnya ? (
            <>
              <p className="mt-3 text-xl font-semibold tracking-tight">
                {formatTanggal(sesiBerikutnya.tanggal)}
              </p>
              <p className="mt-0.5 text-sm text-muted">
                {formatJam(sesiBerikutnya.jam)} · {sesiBerikutnya.lokasi}
              </p>
              {sesiBerikutnya.jenis === "pertandingan" ? (
                <p className="mt-2 inline-flex rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-800">
                  Lawan: {sesiBerikutnya.lawan || "belum ditentukan"}
                </p>
              ) : null}
              <div className="mt-4 flex gap-2">
                <Link href={`/absensi/${sesiBerikutnya.id}`} className="btn flex-1">
                  Isi absensi
                </Link>
                <Link href={`/jadwal/${sesiBerikutnya.id}`} className="btn-kecil">
                  Ubah
                </Link>
              </div>
            </>
          ) : (
            <div className="mt-3">
              <p className="text-sm text-muted">Belum ada sesi yang akan datang.</p>
              <Link href="/jadwal" className="btn-kecil mt-3">
                <IkonPlus /> Tambah jadwal
              </Link>
            </div>
          )}
        </section>

        <section className="card p-4 lg:col-span-3">
          <div className="flex items-start justify-between gap-2">
            <h3 className="panel-judul">Kehadiran</h3>
            <span className="badge bg-shell text-muted">{kehadiran.sesi} sesi</span>
          </div>

          <div className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-line">
            <div className="bg-emerald-500" style={{ width: `${persen(kehadiran.hadir, kehadiran.total)}%` }} />
            <div className="bg-sky-400" style={{ width: `${persen(kehadiran.izin, kehadiran.total)}%` }} />
            <div className="bg-amber-400" style={{ width: `${persen(kehadiran.sakit, kehadiran.total)}%` }} />
            <div className="bg-red-400" style={{ width: `${persen(kehadiran.tanpaKabar, kehadiran.total)}%` }} />
          </div>

          <dl className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
            {[
              { label: "Hadir", nilai: kehadiran.hadir, warna: "bg-emerald-500" },
              { label: "Izin", nilai: kehadiran.izin, warna: "bg-sky-400" },
              { label: "Sakit", nilai: kehadiran.sakit, warna: "bg-amber-400" },
              { label: "Tanpa kabar", nilai: kehadiran.tanpaKabar, warna: "bg-red-400" },
            ].map((s) => (
              <div key={s.label} className="rounded-xl bg-shell px-3 py-2">
                <dt className="flex items-center gap-1.5 text-xs text-muted">
                  <span className={`h-1.5 w-1.5 rounded-full ${s.warna}`} />
                  {s.label}
                </dt>
                <dd className="angka mt-0.5 text-lg font-semibold">{s.nilai}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-4 space-y-2">
            {sesiTercatat.slice(0, 3).map((s) => {
              const p = persen(s.hadir, s.tercatat);
              return (
                <Link
                  key={s.id}
                  href={`/absensi/${s.id}`}
                  className="flex items-center gap-3 rounded-xl px-1 py-1 hover:bg-shell"
                >
                  <span className="w-16 shrink-0 text-xs text-muted">
                    {formatTanggal(s.tanggal).split(", ")[1]}
                  </span>
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                    <span className="block h-full rounded-full bg-emerald-500" style={{ width: `${p}%` }} />
                  </span>
                  <span className="angka w-14 shrink-0 text-right text-xs font-semibold">
                    {s.hadir}/{s.tercatat}
                  </span>
                </Link>
              );
            })}
            {sesiTercatat.length === 0 ? (
              <p className="text-sm text-muted">Belum ada absensi yang diisi.</p>
            ) : null}
          </div>
        </section>
      </div>

      <section className="card p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="panel-judul">Pertandingan terakhir</h3>
          {terakhir ? <span className="badge bg-shell text-muted">{LABEL_JENIS.pertandingan}</span> : null}
        </div>

        {terakhir ? (
          <>
            <div className="mt-3 flex items-center justify-between gap-4 rounded-xl bg-shell px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{klub.nama}</p>
                <p className="truncate text-sm text-muted">vs {terakhir.lawan || "lawan"}</p>
                <p className="mt-0.5 text-xs text-muted">{formatTanggal(terakhir.tanggal)}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="angka text-3xl font-semibold">
                  {terakhir.skor_kita} – {terakhir.skor_lawan}
                </p>
                <span
                  className={`badge mt-1 ${
                    (terakhir.skor_kita ?? 0) > (terakhir.skor_lawan ?? 0)
                      ? "bg-emerald-100 text-emerald-700"
                      : (terakhir.skor_kita ?? 0) === (terakhir.skor_lawan ?? 0)
                        ? "bg-amber-100 text-amber-700"
                        : "bg-red-100 text-red-600"
                  }`}
                >
                  {(terakhir.skor_kita ?? 0) > (terakhir.skor_lawan ?? 0)
                    ? "Menang"
                    : (terakhir.skor_kita ?? 0) === (terakhir.skor_lawan ?? 0)
                      ? "Seri"
                      : "Kalah"}
                </span>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                  Pencetak gol
                </p>
                {golTerakhir.length > 0 ? (
                  <ul className="mt-1.5 space-y-1 text-sm">
                    {golTerakhir.map((g) => (
                      <li key={g.id} className="flex items-center justify-between gap-2">
                        <span className="truncate">{g.nama}</span>
                        <span className="angka shrink-0 text-xs text-muted">
                          {g.menit ? `${g.menit}'` : "—"}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1.5 text-sm text-muted">Belum ada catatan.</p>
                )}
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Kartu</p>
                {kartuTerakhir.length > 0 ? (
                  <ul className="mt-1.5 space-y-1 text-sm">
                    {kartuTerakhir.map((k) => (
                      <li key={k.id} className="flex items-center justify-between gap-2">
                        <span className="flex min-w-0 items-center gap-1.5">
                          <span
                            className={`h-2.5 w-2 rounded-[2px] ${
                              k.warna === "merah" ? "bg-red-500" : "bg-amber-400"
                            }`}
                          />
                          <span className="truncate">{k.nama}</span>
                        </span>
                        <span className="angka shrink-0 text-xs text-muted">
                          {k.menit ? `${k.menit}'` : "—"}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1.5 text-sm text-muted">Tidak ada kartu.</p>
                )}
              </div>
            </div>

            <Link
              href={`/pertandingan/${terakhir.id}`}
              className="mt-4 flex items-center justify-between rounded-xl border border-line px-3 py-2 text-sm font-medium hover:bg-shell"
            >
              Buka detail pertandingan
              <IkonPanah />
            </Link>
          </>
        ) : (
          <div className="mt-3">
            <p className="text-sm text-muted">Belum ada pertandingan dengan skor.</p>
            <Link href="/jadwal" className="btn-kecil mt-3">
              <IkonPlus /> Tambah pertandingan
            </Link>
          </div>
        )}
      </section>

      <section className="card p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="panel-judul">Kabar terbaru</h3>
          <Link href="/kabar" className="flex items-center gap-1 text-xs font-semibold text-brand-700">
            Semua kabar <IkonPanah />
          </Link>
        </div>
        {kabar.length === 0 ? (
          <p className="mt-2 text-sm text-muted">Belum ada kabar untuk tim.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {kabar.map((k) => (
              <li key={k.id} className="py-2.5 first:pt-0 last:pb-0">
                <p className="text-sm font-medium">{k.judul}</p>
                <p className="mt-0.5 text-[11px] text-muted">{formatTanggal(k.tanggal)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card p-4">
        <h3 className="panel-judul">Komposisi skuad</h3>
        <div className="mt-3 space-y-2.5">
          {DAFTAR_POSISI.map((pos) => {
            const n = jumlahPosisi(pos);
            return (
              <div key={pos} className="flex items-center gap-3">
                <span className="w-20 shrink-0 text-xs text-muted">{LABEL_POSISI[pos]}</span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                  <span
                    className={`block h-full rounded-full ${WARNA_BATANG[pos]}`}
                    style={{ width: `${persen(n, pemain.length || 1)}%` }}
                  />
                </span>
                <span className="angka w-5 shrink-0 text-right text-xs font-semibold">{n}</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
