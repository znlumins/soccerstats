import Link from "next/link";
import { IkonPanah, IkonPlus } from "@/components/icons";
import { getKlub, getKlasemen } from "@/lib/data";
import { PesanBanner } from "@/components/pesan-banner";
import { simpanBaris } from "./actions";
import { NAMA_APLIKASI } from "@/lib/app";

export const dynamic = "force-dynamic";
export const metadata = { title: `Klasemen — ${NAMA_APLIKASI}` };

function hasil(tim: string, klub: string) {
  return tim.trim().toLowerCase() === klub.trim().toLowerCase();
}

type Isian = Partial<
  Record<
    | "pesan"
    | "galat"
    | "tim"
    | "jumlah_main"
    | "menang"
    | "seri"
    | "kalah"
    | "gol_masuk"
    | "gol_bobol",
    string | string[]
  >
>;

export default async function HalamanKlasemen({
  searchParams,
}: {
  searchParams: Promise<Isian>;
}) {
  const sp = await searchParams;
  const pesan = typeof sp.pesan === "string" ? sp.pesan : undefined;
  const galat = typeof sp.galat === "string" ? sp.galat : undefined;
  const isian = (nama: string) => {
    const nilai = sp[nama as keyof Isian];
    return typeof nilai === "string" ? nilai : undefined;
  };
  const klub = await getKlub();
  const baris = await getKlasemen();

  return (
    <div className="space-y-4">
      <div>
        <h2 className="judul-halaman">Klasemen</h2>
        <p className="subjudul">Poin: menang 3, seri 1.</p>
      </div>

      <PesanBanner
        pesan={pesan}
        galat={galat}
        hapus={["tim", "jumlah_main", "menang", "seri", "kalah", "gol_masuk", "gol_bobol"]}
      />

      <details className="card p-4" open={Boolean(galat)}>
        <summary className="buka">
          <IkonPlus /> Tambah tim ke klasemen
        </summary>
        <form action={simpanBaris} className="mt-4 space-y-3">
          <div>
            <label className="label" htmlFor="tim">
              Nama tim
            </label>
            <input
              id="tim"
              name="tim"
              required
              defaultValue={isian("tim")}
              className="input"
              placeholder="Contoh: SSB Bina Taruna"
            />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { name: "jumlah_main", label: "Main" },
              { name: "menang", label: "Menang" },
              { name: "seri", label: "Seri" },
              { name: "kalah", label: "Kalah" },
              { name: "gol_masuk", label: "Gol masuk" },
              { name: "gol_bobol", label: "Gol bobol" },
            ].map((f) => (
              <div key={f.name}>
                <label className="label" htmlFor={f.name}>
                  {f.label}
                </label>
                <input
                  id={f.name}
                  name={f.name}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={999}
                  defaultValue={isian(f.name) ?? 0}
                  className="input"
                />
              </div>
            ))}
          </div>
          <button type="submit" className="btn">
            Simpan tim
          </button>
        </form>
      </details>

      {baris.length === 0 ? (
        <p className="card p-4 text-sm text-muted">Klasemen masih kosong. Tambah tim di atas.</p>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-[11px] uppercase tracking-wide text-muted">
                <th className="w-8 py-2.5 pl-4 font-medium">#</th>
                <th className="py-2.5 font-medium">Tim</th>
                <th className="w-10 py-2.5 text-center font-medium">M</th>
                <th className="hidden w-10 py-2.5 text-center font-medium sm:table-cell">W</th>
                <th className="hidden w-10 py-2.5 text-center font-medium sm:table-cell">D</th>
                <th className="hidden w-10 py-2.5 text-center font-medium sm:table-cell">L</th>
                <th className="w-12 py-2.5 text-center font-medium">SG</th>
                <th className="w-12 py-2.5 pr-4 text-center font-medium">Poin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {baris.map((b, i) => {
                const poin = b.menang * 3 + b.seri;
                const sg = b.gol_masuk - b.gol_bobol;
                const kita = hasil(b.tim, klub.nama);
                return (
                  <tr key={b.id} className={kita ? "bg-brand-50/60" : undefined}>
                    <td className="angka py-3 pl-4 align-top text-xs text-muted">{i + 1}</td>
                    <td className="min-w-0 py-3 pr-2">
                      <Link
                        href={`/klasemen/${b.id}`}
                        className="flex items-start gap-1 py-1 -my-1"
                      >
                        <span className="min-w-0 flex-1">
                          <span className={`block truncate text-sm ${kita ? "font-bold" : "font-medium"}`}>
                            {b.tim}
                          </span>
                          <span className="angka mt-0.5 block text-[11px] text-muted sm:hidden">
                            W {b.menang} · D {b.seri} · L {b.kalah}
                          </span>
                        </span>
                        <IkonPanah className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted" />
                      </Link>
                    </td>
                    <td className="angka py-3 text-center text-sm">{b.jumlah_main}</td>
                    <td className="hidden py-3 text-center text-sm sm:table-cell">{b.menang}</td>
                    <td className="hidden py-3 text-center text-sm sm:table-cell">{b.seri}</td>
                    <td className="hidden py-3 text-center text-sm sm:table-cell">{b.kalah}</td>
                    <td className="angka py-3 text-center text-sm">
                      {sg > 0 ? `+${sg}` : sg}
                    </td>
                    <td className="angka py-3 pr-4 text-center text-sm font-semibold">{poin}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-muted">
        M = main, W = menang, D = seri, L = kalah, SG = selisih gol. Ketuk nama tim untuk mengubah
        atau menghapus.
      </p>
    </div>
  );
}
