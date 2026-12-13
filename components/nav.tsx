"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo, LogoIkon } from "./logo";
import {
  IkonAbsensi,
  IkonBeranda,
  IkonBola,
  IkonGaleri,
  IkonInfo,
  IkonJadwal,
  IkonKabar,
  IkonKlasemen,
  IkonMenu,
  IkonSidebar,
  IkonSkuad,
  IkonStatistik,
} from "./icons";

const TIM = [
  { href: "/", label: "Dasbor", Ikon: IkonBeranda },
  { href: "/skuad", label: "Skuad", Ikon: IkonSkuad },
  { href: "/jadwal", label: "Jadwal", Ikon: IkonJadwal },
  { href: "/absensi", label: "Absensi", Ikon: IkonAbsensi },
  { href: "/pertandingan", label: "Pertandingan", Ikon: IkonBola },
];

const KLUB = [
  { href: "/statistik", label: "Statistik", Ikon: IkonStatistik },
  { href: "/klasemen", label: "Klasemen", Ikon: IkonKlasemen },
  { href: "/kabar", label: "Kabar", Ikon: IkonKabar },
  { href: "/galeri", label: "Galeri", Ikon: IkonGaleri },
  { href: "/info", label: "Info Klub", Ikon: IkonInfo },
];

const BAWAH = [
  { href: "/", label: "Dasbor", Ikon: IkonBeranda },
  { href: "/skuad", label: "Skuad", Ikon: IkonSkuad },
  { href: "/jadwal", label: "Jadwal", Ikon: IkonJadwal },
  { href: "/absensi", label: "Absensi", Ikon: IkonAbsensi },
  { href: "/lainnya", label: "Lainnya", Ikon: IkonMenu },
];

const MENU_LAIN = ["/pertandingan", "/statistik", "/klasemen", "/kabar", "/galeri", "/info", "/lainnya"];

const KUNCI_SIMPAN = "sidebar-ringkas";

export function Nav({
  namaKlub,
  pelatih,
  tanggal,
}: {
  namaKlub: string;
  pelatih: string;
  tanggal: string;
}) {
  const pathname = usePathname();
  const [ringkas, setRingkas] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      setRingkas(localStorage.getItem(KUNCI_SIMPAN) === "1");
    } catch {
      // localStorage bisa ditolak; biarkan sidebar penuh.
    }
    // Transisi baru dinyalakan satu frame sesudahnya, supaya muat ulang
    // dalam keadaan ringkas tidak terlihat beranimasi menutup.
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const ubahRingkas = () => {
    setRingkas((lama) => {
      const baru = !lama;
      try {
        localStorage.setItem(KUNCI_SIMPAN, baru ? "1" : "0");
      } catch {
        // abaikan
      }
      return baru;
    });
  };

  // Shortcut Ctrl+B / Cmd+B, atau tombol [ .
  useEffect(() => {
    const saatTekan = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      const tombolB = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b";
      if (tombolB || e.key === "[") {
        e.preventDefault();
        ubahRingkas();
      }
    };
    window.addEventListener("keydown", saatTekan);
    return () => window.removeEventListener("keydown", saatTekan);
  }, []);

  const aktif = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const aktifLainnya =
    pathname === "/lainnya" ||
    MENU_LAIN.some((href) => href !== "/lainnya" && pathname.startsWith(href));

  const petunjuk = "Ctrl+B";
  const labelTombol = ringkas ? `Perbesar sidebar (${petunjuk})` : `Perkecil sidebar (${petunjuk})`;

  return (
    <>
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 flex-col overflow-hidden border-r border-line bg-white px-3 py-4 md:flex ${
          mounted ? "transition-[width] duration-200" : ""
        } ${ringkas ? "w-[68px]" : "w-56"}`}
      >
        {/* Bagian atas: logo dan info klub, selalu diam. */}
        <div className="shrink-0">
          <Link
            href="/"
            className={`flex text-brand-700 ${ringkas ? "justify-center px-0" : "px-1 py-1"}`}
          >
            {ringkas ? (
              <LogoIkon className="h-8 w-8" />
            ) : (
              <Logo className="h-[22px] w-auto" />
            )}
          </Link>
          {!ringkas && (
            <div className="mb-5 mt-2 px-1">
              <p className="truncate text-xs font-semibold text-ink" title={namaKlub}>
                {namaKlub}
              </p>
              <p className="truncate text-[10px] leading-snug text-muted">
                {pelatih} · {tanggal}
              </p>
            </div>
          )}
        </div>

        {/* Bagian tengah: hanya daftar menu yang bisa di-scroll. */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          {[
            { judul: "Tim", menu: TIM },
            { judul: "Klub", menu: KLUB },
          ].map((grup, urutan) => (
            <div
              key={grup.judul}
              className={
                ringkas
                  ? urutan === 0
                    ? "mb-3"
                    : "mb-3 border-t border-line pt-3"
                  : "mb-4"
              }
            >
              {!ringkas && (
                <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                  {grup.judul}
                </p>
              )}
              <nav className="flex flex-col gap-0.5">
                {grup.menu.map(({ href, label, Ikon }) => {
                  const on = aktif(href);
                  return (
                    <Link
                      key={href}
                      href={href}
                      title={ringkas ? label : undefined}
                      aria-label={ringkas ? label : undefined}
                      aria-current={on ? "page" : undefined}
                      className={`flex items-center rounded-xl py-2 text-sm font-medium transition ${
                        ringkas ? "justify-center px-0" : "gap-2.5 px-3"
                      } ${on ? "bg-brand-50 text-brand-700" : "text-ink/75 hover:bg-shell hover:text-ink"}`}
                    >
                      <Ikon className="h-[18px] w-[18px] shrink-0" />
                      {!ringkas && <span className="truncate">{label}</span>}
                    </Link>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>

        {/* Bagian bawah: tombol besar/kecil, selalu terlihat. */}
        <div className={`shrink-0 border-t border-line pt-3 ${ringkas ? "" : "px-0.5"}`}>
          <button
            type="button"
            onClick={ubahRingkas}
            aria-label={labelTombol}
            aria-expanded={!ringkas}
            title={labelTombol}
            className={`flex h-10 w-full items-center rounded-xl text-sm font-medium text-ink/75 transition hover:bg-shell hover:text-ink ${
              ringkas ? "justify-center px-0" : "gap-2 px-3"
            }`}
          >
            <IkonSidebar
              className={`h-[18px] w-[18px] shrink-0 transition-transform duration-200 ${ringkas ? "rotate-180" : ""}`}
            />
            {!ringkas && <span>Perkecil</span>}
          </button>
        </div>
      </aside>

      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        <ul className="mx-auto flex max-w-lg">
          {BAWAH.map(({ href, label, Ikon }) => {
            const on = href === "/lainnya" ? aktifLainnya : aktif(href);
            return (
              <li key={href} className="flex-1">
                <Link
                  href={href}
                  aria-current={on ? "page" : undefined}
                  className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold ${
                    on ? "text-brand-600" : "text-muted"
                  }`}
                >
                  <Ikon className="h-5 w-5" />
                  <span>{label}</span>
                  <span className={`h-[3px] w-5 rounded-full ${on ? "bg-brand-600" : "bg-transparent"}`} />
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
