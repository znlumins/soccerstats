import Link from "next/link";
import { notFound } from "next/navigation";
import { HapusButton } from "@/components/hapus-button";
import { IkonKembali } from "@/components/icons";
import { getSatuKlasemen } from "@/lib/data";
import { hapusBaris, simpanBaris } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ubah klasemen — Klub Kita" };

type Isian = Partial<Record<
  "pesan" | "galat" | "tim" | "jumlah_main" | "menang" | "seri" | "kalah" | "gol_masuk" | "gol_bobol",
  string | string[]
>>;

function satu(nilai: string | string[] | undefined): string | undefined {
  return typeof nilai === "string" ? nilai : undefined;
}

export default async function HalamanUbahKlasemen({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Isian>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const barisId = Number(id);
  const baris = Number.isFinite(barisId) ? getSatuKlasemen(barisId) : undefined;
  if (!baris) notFound();

  const pesan = satu(sp.pesan);
  const galat = satu(sp.galat);

  const kolom = [
    { name: "jumlah_main", label: "Main", nilai: baris.jumlah_main },
    { name: "menang", label: "Menang", nilai: baris.menang },
    { name: "seri", label: "Seri", nilai: baris.seri },
    { name: "kalah", label: "Kalah", nilai: baris.kalah },
    { name: "gol_masuk", label: "Gol masuk", nilai: baris.gol_masuk },
    { name: "gol_bobol", label: "Gol bobol", nilai: baris.gol_bobol },
  ] as const;

  return (
    <div className="space-y-4">
      <Link href="/klasemen" className="inline-flex items-center gap-1 text-sm font-medium text-muted">
        <IkonKembali /> Klasemen
      </Link>

      <div>
        <h2 className="judul-halaman">{baris.tim}</h2>
        <p className="subjudul">
          {baris.menang * 3 + baris.seri} poin dari {baris.jumlah_main} laga.
        </p>
      </div>

      {pesan ? <p className="pesan">{pesan}</p> : null}
      {galat ? <p className="pesan-galat">{galat}</p> : null}

      <form action={simpanBaris} className="card space-y-3 p-4">
        <input type="hidden" name="id" value={baris.id} />
        <div>
          <label className="label" htmlFor="tim">
            Nama tim
          </label>
          <input
            id="tim"
            name="tim"
            required
            defaultValue={satu(sp.tim) ?? baris.tim}
            className="input"
          />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {kolom.map((f) => (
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
                defaultValue={satu(sp[f.name]) ?? f.nilai}
                className="input"
              />
            </div>
          ))}
        </div>
        <button type="submit" className="btn">
          Simpan perubahan
        </button>
      </form>

      <form action={hapusBaris} className="card space-y-2 border-red-100 p-4">
        <input type="hidden" name="id" value={baris.id} />
        <p className="text-sm font-semibold">Hapus tim dari klasemen</p>
        <HapusButton label="Hapus tim" konfirmasi={`Hapus ${baris.tim} dari klasemen?`} />
      </form>
    </div>
  );
}
