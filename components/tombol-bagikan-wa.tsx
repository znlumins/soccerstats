"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Tombol "Salin teks" dan "Kirim ke WhatsApp".
 * Teks sudah disusun di server, jadi komponen ini hanya menyalin dan membuka wa.me.
 */
export function TombolBagikanWa({
  teks,
  nada = "terang",
}: {
  teks: string;
  nada?: "terang" | "gelap";
}) {
  const [status, setStatus] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  function kabari(pesan: string) {
    setStatus(pesan);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(""), 2000);
  }

  async function salin() {
    try {
      await navigator.clipboard.writeText(teks);
      kabari("Tersalin");
      return;
    } catch {
      // Clipboard API bisa ditolak; pakai cara lama di bawah.
    }

    const area = document.createElement("textarea");
    area.value = teks;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.focus();
    area.select();
    area.setSelectionRange(0, area.value.length);
    let berhasil = false;
    try {
      berhasil = document.execCommand("copy");
    } catch {
      berhasil = false;
    }
    document.body.removeChild(area);
    kabari(berhasil ? "Tersalin" : "Gagal salin");
  }

  const gaya = nada === "gelap" ? "border-white/20 bg-white/10 text-white active:bg-white/20" : "";

  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={salin} className={`btn-kecil ${gaya}`} aria-live="polite">
        {status || "Salin teks"}
      </button>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(teks)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={`btn-kecil ${gaya}`}
      >
        Kirim ke WhatsApp
      </a>
    </div>
  );
}
