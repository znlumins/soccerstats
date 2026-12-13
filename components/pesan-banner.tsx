"use client";

import { useEffect } from "react";

/**
 * Banner pesan/galat. Setelah dibaca, ?pesan= dan ?galat= dibuang dari URL
 * supaya banner yang sama tidak muncul lagi saat halaman di-refresh.
 */
export function PesanBanner({ pesan, galat }: { pesan?: string; galat?: string }) {
  // Tanpa daftar dependensi: dijalankan setelah setiap render, termasuk
  // setelah redirect server action yang membawa pesan baru.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("pesan") && !url.searchParams.has("galat")) return;
    url.searchParams.delete("pesan");
    url.searchParams.delete("galat");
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
