"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { IkonPanah } from "@/components/icons";
import type { Pemain, Posisi } from "@/lib/data";
import { umur } from "@/lib/format";

// Ditulis ulang di sini supaya bundel browser tidak ikut memuat lib/data (database).
const DAFTAR_POSISI: Posisi[] = ["kiper", "bek", "tengah", "penyerang"];
const LABEL_POSISI: Record<Posisi, string> = {
  kiper: "Kiper",
  bek: "Bek",
  tengah: "Tengah",
  penyerang: "Penyerang",
};

const WARNA_LENCANA: Record<Posisi, string> = {
  kiper: "bg-sky-50 text-sky-700",
  bek: "bg-emerald-50 text-emerald-700",
  tengah: "bg-brand-50 text-brand-700",
  penyerang: "bg-violet-50 text-violet-700",
};

/** Daftar pemain dengan pencarian nama/nomor dan saringan posisi. */
export function DaftarSkuad({ pemain }: { pemain: Pemain[] }) {
  const [cari, setCari] = useState("");
  const [posisi, setPosisi] = useState<Posisi | "semua">("semua");

  const tampil = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return pemain.filter((p) => {
      if (posisi !== "semua" && p.posisi !== posisi) return false;
      if (!q) return true;
      return p.nama.toLowerCase().includes(q) || String(p.nomor).includes(q);
    });
  }, [cari, posisi, pemain]);

  return (
    <div className="space-y-3">
      <div className="card space-y-3 p-4">
        <div>
          <label className="label" htmlFor="cari-pemain">
            Cari pemain
          </label>
          <input
            id="cari-pemain"
            type="search"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder="Nama atau nomor punggung"
            className="input"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { nilai: "semua" as const, label: "Semua", jumlah: pemain.length },
            ...DAFTAR_POSISI.map((p) => ({
              nilai: p,
              label: LABEL_POSISI[p],
              jumlah: pemain.filter((x) => x.posisi === p).length,
            })),
          ].map((t) => {
            const on = posisi === t.nilai;
            return (
              <button
                key={t.nilai}
                type="button"
                onClick={() => setPosisi(t.nilai)}
                aria-pressed={on}
                className={`min-h-10 rounded-lg border px-3 text-xs font-semibold transition ${
                  on
                    ? "border-brand-500 bg-brand-50 text-brand-700"
                    : "border-line bg-white text-muted active:bg-shell"
                }`}
              >
                {t.label} <span className="angka">{t.jumlah}</span>
              </button>
            );
          })}
        </div>
      </div>

      {tampil.length === 0 ? (
        <p className="card p-4 text-sm text-muted">Tidak ada pemain yang cocok dengan pencarian.</p>
      ) : (
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
            <p className="text-xs font-medium text-muted">Daftar pemain</p>
            <p className="text-xs font-medium text-muted">{tampil.length} orang</p>
          </div>
          <ul className="divide-y divide-line">
            {tampil.map((p) => {
              const usia = umur(p.tanggal_lahir);
              return (
                <li key={p.id}>
                  <Link href={`/skuad/${p.id}`} className="baris-tabel hover:bg-shell">
                    <span className="angka flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-shell text-xs font-semibold text-ink">
                      {p.nomor}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{p.nama}</p>
                      <p className="text-xs text-muted">
                        {usia !== null ? `${usia} tahun` : "Umur belum diisi"}
                      </p>
                      {p.telepon ? (
                        <p className="angka truncate text-xs text-muted">{p.telepon}</p>
                      ) : null}
                    </div>
                    <span className={`badge shrink-0 ${WARNA_LENCANA[p.posisi]}`}>
                      {LABEL_POSISI[p.posisi]}
                    </span>
                    <IkonPanah className="h-4 w-4 shrink-0 text-muted" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
