"use client";

import { useState } from "react";

export function HapusButton({
  label = "Hapus",
  konfirmasi = "Hapus data ini? Tidak bisa dibatalkan.",
  tumpuk = false,
}: {
  label?: string;
  konfirmasi?: string;
  /** Tombol konfirmasi ditumpuk ke bawah, untuk ruang sempit seperti kartu foto. */
  tumpuk?: boolean;
}) {
  const [siap, setSiap] = useState(false);

  if (!siap) {
    return (
      <button
        type="button"
        className="btn-bahaya"
        aria-label={konfirmasi}
        onClick={() => setSiap(true)}
      >
        {label}
      </button>
    );
  }

  return (
    <span
      className={`flex gap-1.5 ${tumpuk ? "w-full flex-col" : "items-center"}`}
      title={konfirmasi}
    >
      <button
        type="submit"
        className={`btn-bahaya border-red-600 bg-red-600 text-white active:bg-red-700 ${
          tumpuk ? "w-full px-2" : ""
        }`}
        aria-label={konfirmasi}
      >
        Ya, hapus
      </button>
      <button
        type="button"
        className={`btn-kecil ${tumpuk ? "w-full" : ""}`}
        onClick={() => setSiap(false)}
      >
        Batal
      </button>
    </span>
  );
}
