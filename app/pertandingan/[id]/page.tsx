import Link from "next/link";
import { notFound } from "next/navigation";
import { HapusButton } from "@/components/hapus-button";
import { IkonKembali, IkonPlus } from "@/components/icons";
import { getGol, getKartu, getKlub, getPemain, getSatuSesi } from "@/lib/data";
import { PesanBanner } from "@/components/pesan-banner";
import { formatJam, formatTanggal } from "@/lib/format";
import { teksRekapTanding } from "@/lib/bagikan";
import { TombolBagikanWa } from "@/components/tombol-bagikan-wa";
import { hapusGol, hapusKartu, simpanSkor, tambahGol, tambahKartu } from "../actions";
import { NAMA_APLIKASI } from "@/lib/app";

export const dynamic = "force-dynamic";
export const metadata = { title: `Detail pertandingan — ${NAMA_APLIKASI}` };

export default async function HalamanPertandinganDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ pesan?: string; galat?: string }>;
}) {
  const { id } = await params;
  const { pesan, galat } = await searchParams;
  const eventId = Number(id);
  const laga = Number.isFinite(eventId) ? await getSatuSesi(eventId) : undefined;
  if (!laga || laga.jenis !== "pertandingan") notFound();

  const klub = await getKlub();
  const pemain = await getPemain();
  const gol = await getGol(laga.id);
  const kartu = await getKartu(laga.id);
  const selesai = laga.skor_kita !== null && laga.skor_lawan !== null;
  const menang = selesai && (laga.skor_kita ?? 0) > (laga.skor_lawan ?? 0);
  const seri = selesai && laga.skor_kita === laga.skor_lawan;

  // Gol dan kartu digabung; yang tanpa menit ditaruh di akhir.
  const linimasa = [
    ...gol.map((g) => ({ kunci: `gol-${g.id}`, menit: g.menit, jenis: "gol" as const, nama: g.nama, warna: "" })),
    ...kartu.map((k) => ({
      kunci: `kartu-${k.id}`,
      menit: k.menit,
      jenis: "kartu" as const,
      nama: k.nama,
      warna: k.warna,
    })),
  ].sort((a, b) => (a.menit ?? 999) - (b.menit ?? 999));

  return (
    <div className="space-y-4">
      <Link href="/pertandingan" className="tautan-kembali">
        <IkonKembali /> Pertandingan
      </Link>

      <PesanBanner pesan={pesan} galat={galat} />

      <section className="card p-4 md:p-5">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <p className="text-xs text-muted">
            {formatTanggal(laga.tanggal)} · {formatJam(laga.jam)}
          </p>
          <span className="badge bg-shell text-muted">{laga.lokasi}</span>
        </div>

        <div className="mt-4 text-center">
          {selesai ? (
            <p className="skor text-3xl">
              {laga.skor_kita} – {laga.skor_lawan}
            </p>
          ) : (
            <p className="text-sm font-medium text-muted">vs</p>
          )}
          {selesai ? (
            <span
              className={`badge mt-1 ${
                menang
                  ? "bg-emerald-50 text-emerald-700"
                  : seri
                    ? "bg-amber-50 text-amber-700"
                    : "bg-red-50 text-red-600"
              }`}
            >
              {menang ? "Menang" : seri ? "Seri" : "Kalah"}
            </span>
          ) : null}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="min-w-0">
            <p className="text-xs text-muted">Tuan rumah</p>
            <p className="text-sm font-semibold leading-snug">{klub.nama}</p>
          </div>
          <div className="min-w-0 text-right">
            <p className="text-xs text-muted">Lawan</p>
            <p className="text-sm font-semibold leading-snug">
              {laga.lawan || "belum ditentukan"}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Link href={`/absensi/${laga.id}`} className="btn-kecil">
            Lihat absensi pertandingan
          </Link>
        </div>
        <div className="mt-2">
          <TombolBagikanWa teks={teksRekapTanding(laga, klub, gol, kartu)} />
        </div>
      </section>

      {laga.catatan ? (
        <section className="card p-4">
          <h3 className="panel-judul">Catatan pertandingan</h3>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink/85">
            {laga.catatan}
          </p>
        </section>
      ) : null}

      <form action={simpanSkor} className="card space-y-3 p-4">
        <input type="hidden" name="event_id" value={laga.id} />
        <h3 className="panel-judul">Skor akhir</h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="skor_kita">
              Gol kita
            </label>
            <input
              id="skor_kita"
              name="skor_kita"
              type="number"
              inputMode="numeric"
              min={0}
              max={999}
              required
              defaultValue={laga.skor_kita ?? ""}
              className="input"
            />
          </div>
          <div>
            <label className="label" htmlFor="skor_lawan">
              Gol lawan
            </label>
            <input
              id="skor_lawan"
              name="skor_lawan"
              type="number"
              inputMode="numeric"
              min={0}
              max={999}
              required
              defaultValue={laga.skor_lawan ?? ""}
              className="input"
            />
          </div>
        </div>
        <button type="submit" className="btn">
          Simpan skor
        </button>
      </form>

      <section className="card p-4">
        <div className="flex items-center justify-between">
          <h3 className="panel-judul">Linimasa laga</h3>
          <span className="badge bg-shell text-muted">{linimasa.length}</span>
        </div>
        {linimasa.length === 0 ? (
          <p className="mt-2 text-sm text-muted">Belum ada gol atau kartu pada laga ini.</p>
        ) : (
          <ol className="mt-3 divide-y divide-line">
            {linimasa.map((k) => (
              <li key={k.kunci} className="flex items-center gap-3 py-2">
                <span className="angka w-9 shrink-0 text-xs font-semibold text-muted">
                  {k.menit ? `${k.menit}'` : "—"}
                </span>
                <span
                  className={`h-3 w-3 shrink-0 rounded-full ${
                    k.jenis === "gol"
                      ? "bg-brand-500"
                      : k.warna === "merah"
                        ? "bg-red-500"
                        : "bg-amber-400"
                  }`}
                />
                <span className="min-w-0 flex-1 truncate text-sm">{k.nama}</span>
                <span className="shrink-0 text-[11px] text-muted">
                  {k.jenis === "gol" ? "Gol" : `Kartu ${k.warna}`}
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card min-w-0 p-4">
          <div className="flex items-center justify-between">
            <h3 className="panel-judul">Pencetak gol</h3>
            <span className="badge bg-shell text-muted">{gol.length}</span>
          </div>

          {gol.length > 0 ? (
            <ul className="mt-3 divide-y divide-line">
              {gol.map((g) => (
                <li key={g.id} className="flex items-center gap-2 py-2">
                  <span className="min-w-0 flex-1 truncate text-sm">{g.nama}</span>
                  <span className="angka shrink-0 text-xs text-muted">
                    {g.menit ? `${g.menit}'` : "—"}
                  </span>
                  <form action={hapusGol}>
                    <input type="hidden" name="id" value={g.id} />
                    <input type="hidden" name="event_id" value={laga.id} />
                    <HapusButton label="Hapus" konfirmasi={`Hapus gol ${g.nama}?`} />
                  </form>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-muted">Belum ada pencetak gol.</p>
          )}

          <form action={tambahGol} className="mt-3 space-y-2.5 rounded-xl bg-shell p-3">
            <input type="hidden" name="event_id" value={laga.id} />
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Tambah gol</p>
            <select name="player_id" required defaultValue="" className="input min-w-0">
              <option value="" disabled>
                Pilih pemain
              </option>
              {pemain.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nomor} · {p.nama}
                </option>
              ))}
            </select>
            <input
              name="menit"
              type="number"
              inputMode="numeric"
              min={1}
              max={130}
              className="input"
              placeholder="Menit (boleh kosong)"
            />
            <button type="submit" className="btn-kecil w-full">
              <IkonPlus /> Tambah pencetak gol
            </button>
          </form>
        </section>

        <section className="card min-w-0 p-4">
          <div className="flex items-center justify-between">
            <h3 className="panel-judul">Kartu</h3>
            <span className="badge bg-shell text-muted">{kartu.length}</span>
          </div>

          {kartu.length > 0 ? (
            <ul className="mt-3 divide-y divide-line">
              {kartu.map((k) => (
                <li key={k.id} className="flex items-center gap-2 py-2">
                  <span
                    className={`h-3 w-2 shrink-0 rounded-[2px] ${
                      k.warna === "merah" ? "bg-red-500" : "bg-amber-400"
                    }`}
                  />
                  <span className="min-w-0 flex-1 truncate text-sm">
                    {k.nama}
                    <span className="ml-1 text-xs text-muted">
                      {k.warna === "merah" ? "merah" : "kuning"}
                    </span>
                  </span>
                  <span className="angka shrink-0 text-xs text-muted">
                    {k.menit ? `${k.menit}'` : "—"}
                  </span>
                  <form action={hapusKartu}>
                    <input type="hidden" name="id" value={k.id} />
                    <input type="hidden" name="event_id" value={laga.id} />
                    <HapusButton label="Hapus" konfirmasi={`Hapus kartu ${k.nama}?`} />
                  </form>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-muted">Tidak ada kartu.</p>
          )}

          <form action={tambahKartu} className="mt-3 space-y-2.5 rounded-xl bg-shell p-3">
            <input type="hidden" name="event_id" value={laga.id} />
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
              Tambah kartu
            </p>
            <select name="player_id" required defaultValue="" className="input min-w-0">
              <option value="" disabled>
                Pilih pemain
              </option>
              {pemain.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nomor} · {p.nama}
                </option>
              ))}
            </select>
            <div className="grid min-w-0 grid-cols-2 gap-2.5">
              <select name="warna" defaultValue="kuning" className="input min-w-0">
                <option value="kuning">Kuning</option>
                <option value="merah">Merah</option>
              </select>
              <input
                name="menit"
                type="number"
                inputMode="numeric"
                min={1}
                max={130}
                className="input"
                placeholder="Menit"
              />
            </div>
            <button type="submit" className="btn-kecil w-full">
              <IkonPlus /> Tambah kartu
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
