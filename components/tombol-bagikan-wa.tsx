"use client";

import { useEffect, useRef, useState } from "react";
import { IkonSalin, IkonWhatsApp } from "@/components/icons";

/**
 * Tombol "Salin teks" dan "Kirim ke WhatsApp".
 * Teks sudah disusun di server, jadi komponen ini hanya menyalin dan membuka wa.me.
 * Nada "gelap" dipakai di kartu gelap: tombol tampil ringkas tanpa kotak besar.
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

  const tautanWa = `https://wa.me/?text=${encodeURIComponent(teks)}`;

  if (nada === "gelap") {
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[10px] font-medium text-white/40">Bagikan:</span>
        <button
          type="button"
          onClick={salin}
          aria-live="polite"
          className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 px-2.5 py-1.5 text-xs font-medium text-white/70 transition hover:bg-white/10 hover:text-white"
        >
          <IkonSalin className="h-3.5 w-3.5" />
          {status || "Salin"}
        </button>
        <a
          href={tautanWa}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 px-2.5 py-1.5 text-xs font-medium text-white/70 transition hover:bg-white/10 hover:text-white"
        >
          <IkonWhatsApp className="h-3.5 w-3.5" />
          WhatsApp
        </a>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={salin} className="btn-kecil" aria-live="polite">
        {status || "Salin teks"}
      </button>
      <a href={tautanWa} target="_blank" rel="noopener noreferrer" className="btn-kecil">
        Kirim ke WhatsApp
      </a>
    </div>
  );
}
