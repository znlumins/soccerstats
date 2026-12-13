"use client";

import { useEffect } from "react";

/**
 * Banner pesan/galat. Setelah dibaca, ?pesan= dan ?galat= dibuang dari URL
 * supaya banner yang sama tidak muncul lagi saat halaman di-refresh.
 * Parameter lain (misalnya sisa isian form) ikut dibersihkan lewat `hapus`.
 */
export function PesanBanner({
  pesan,
  galat,
  hapus = [],
}: {
  pesan?: string;
  galat?: string;
  hapus?: string[];
}) {
  // Tanpa daftar dependensi: dijalankan setelah setiap render, termasuk
  // setelah redirect server action yang membawa pesan baru.
  useEffect(() => {
    const url = new URL(window.location.href);
    const kunci = ["pesan", "galat", ...hapus];
    let ada = false;
    for (const nama of kunci) {
      if (url.searchParams.has(nama)) {
        url.searchParams.delete(nama);
        ada = true;
      }
    }
    if (!ada) return;
    window.history.replaceState(
      window.history.state,
      "",
      `${url.pathname}${url.search}${url.hash}`,
    );
  });

  if (!pesan && !galat) return null;

  return (
    <>
      {pesan ? (
        <p className="pesan" role="status">
          {pesan}
        </p>
      ) : null}
      {galat ? (
        <p className="pesan-galat" role="alert">
          {galat}
        </p>
      ) : null}
    </>
  );
}
