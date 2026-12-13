"use client";

import { useState } from "react";

export function HapusButton({
  label = "Hapus",
  konfirmasi = "Hapus data ini? Tidak bisa dibatalkan.",
}: {
  label?: string;
  konfirmasi?: string;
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
    <span className="flex items-center gap-1.5" title={konfirmasi}>
      <button
        type="submit"
        className="btn-bahaya border-red-600 bg-red-600 text-white active:bg-red-700"
        aria-label={konfirmasi}
      >
        Ya, hapus
      </button>
      <button type="button" className="btn-kecil" onClick={() => setSiap(false)}>
        Batal
      </button>
    </span>
  );
}
