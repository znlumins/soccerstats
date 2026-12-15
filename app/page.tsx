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
import { teksSesi } from "@/lib/bagikan";
import { TombolBagikanWa } from "@/components/tombol-bagikan-wa";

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

export default async function Dasbor() {
  const klub = await getKlub();
  const pemain = await getPemain();
  const sesiBerikutnya = await getSesiBerikutnya();
  const kehadiran = await getRekapKehadiran();
  const tanding = await getRekapTanding();
  const terakhir = await getPertandinganTerakhir();
  const golTerakhir = terakhir ? await getGol(terakhir.id) : [];
  const kartuTerakhir = terakhir ? await getKartu(terakhir.id) : [];
  const kabar = await getKabar(2);

  const persenHadir = persen(kehadiran.hadir, kehadiran.total);
  // getSesiRingkas() mengurutkan dari yang terbaru, jadi balik untuk grafik kiri-ke-kanan.
  const sesiTercatat = (await getSesiRingkas()).filter((s) => s.tercatat > 0).reverse();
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
              {sesiTercatat.slice(-5).map((s, i, daftar) => {
                const p = persen(s.hadir, s.tercatat);
                const terbaru = i === daftar.length - 1;
                const kelasTeks = terbaru
                  ? "font-medium text-ink"
                  : "text-muted group-hover:text-ink";
                return (
                  <Link
                    key={s.id}
                    href={`/absensi/${s.id}`}
                    title={`${formatTanggal(s.tanggal)}: ${s.hadir}/${s.tercatat} hadir (${p}%)`}
                    className="group flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg py-1 transition hover:bg-shell/70"
                  >
                    <span
                      className={`angka whitespace-nowrap text-[10px] leading-none transition ${kelasTeks}`}
                    >
                      {p}%
                    </span>
                    <span className="flex h-10 w-3.5 items-end rounded-full bg-shell">
                      <span
                        className="w-full rounded-full bg-brand-500 transition group-hover:bg-brand-600"
                        style={{ height: `${p}%` }}
                      />
                    </span>
                    <span
                      className={`angka whitespace-nowrap text-[10px] leading-none transition ${kelasTeks}`}
                    >
                      {s.tanggal.slice(8, 10)}/{s.tanggal.slice(5, 7)}
                    </span>
                  </Link>
                );
              })}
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

      <div className="grid gap-3 lg:grid-cols-5">
        <section className="card flex h-full flex-col border-ink bg-ink p-4 text-white lg:col-span-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/50">
              Sesi berikutnya
            </h3>
            {sesiBerikutnya ? (
              <div className="flex items-center gap-1.5">
                <span className="badge border border-brand-500/50 bg-brand-500/20 text-brand-100">
                  {sisaHari(sesiBerikutnya.tanggal)}
                </span>
                <span className="badge bg-white/10 text-white/70">
                  {LABEL_JENIS[sesiBerikutnya.jenis]}
                </span>
              </div>
            ) : null}
          </div>

          {sesiBerikutnya ? (
            <>
              <p className="mt-3 text-xl font-semibold tracking-tight text-white">
                {formatTanggal(sesiBerikutnya.tanggal)}
              </p>
              <p className="mt-1 text-sm text-white/60">
                {formatJam(sesiBerikutnya.jam)} · {sesiBerikutnya.lokasi}
              </p>
              {sesiBerikutnya.jenis === "pertandingan" ? (
                <p className="mt-2 inline-flex rounded-lg border border-white/15 px-2.5 py-1 text-xs font-medium text-white/80">
                  Lawan: {sesiBerikutnya.lawan || "belum ditentukan"}
                </p>
              ) : null}
              <div className="mt-auto space-y-3 pt-6">
                <div className="flex gap-2">
                  <Link href={`/absensi/${sesiBerikutnya.id}`} className="btn flex-1">
                    Isi absensi
                  </Link>
                  <Link
                    href={`/jadwal/${sesiBerikutnya.id}`}
                    className="btn-kecil border-white/20 bg-white/10 text-white active:bg-white/20"
                  >
                    Ubah
                  </Link>
                </div>
                <div className="border-t border-white/10 pt-2.5">
                  <TombolBagikanWa teks={teksSesi(sesiBerikutnya, klub)} nada="gelap" />
                </div>
              </div>
            </>
          ) : (
            <div className="mt-3">
              <p className="text-sm text-white/60">Belum ada sesi yang akan datang.</p>
              <Link
                href="/jadwal"
                className="btn-kecil mt-3 border-white/20 bg-white/10 text-white active:bg-white/20"
              >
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
            {sesiTercatat.slice(-3).reverse().map((s) => {
              const p = persen(s.hadir, s.tercatat);
              return (
                <Link
                  key={s.id}
                  href={`/absensi/${s.id}`}
                  className="flex min-h-10 items-center gap-3 rounded-xl px-2 hover:bg-shell"
                >
                  <span className="w-16 shrink-0 whitespace-nowrap text-xs text-muted">
                    {(formatTanggal(s.tanggal).split(", ")[1] ?? "—").replace(/ \d{4}$/, "")}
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
            <div className="mt-3 rounded-xl border border-line px-4 py-4">
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                <p className="min-w-0 truncate text-xs font-semibold text-right sm:text-sm">
                  {klub.nama}
                </p>
                <p className="skor text-3xl">
                  {terakhir.skor_kita}
                  <span className="mx-1 text-muted">–</span>
                  {terakhir.skor_lawan}
                </p>
                <p className="min-w-0 truncate text-xs font-semibold sm:text-sm">
                  {terakhir.lawan || "lawan"}
                </p>
              </div>
              <div className="mt-3 flex items-center justify-center gap-2">
                <span
                  className={`badge ${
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
                <span className="text-xs text-muted">{formatTanggal(terakhir.tanggal)}</span>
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
          <Link
            href="/kabar"
            className="flex min-h-10 items-center gap-1 rounded-lg px-1 text-xs font-semibold text-brand-700"
          >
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

    </div>
  );
}
