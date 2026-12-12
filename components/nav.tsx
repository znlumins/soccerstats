"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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

export function Nav() {
  const pathname = usePathname();
  const aktif = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const aktifLainnya =
    pathname === "/lainnya" ||
    MENU_LAIN.some((href) => href !== "/lainnya" && pathname.startsWith(href));

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-56 shrink-0 flex-col overflow-y-auto border-r border-line bg-white px-3 py-4 md:flex">
        <Link href="/" className="mb-6 flex items-center gap-2.5 px-1">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
            <IkonBola className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold leading-tight">Klub Kita</p>
            <p className="text-[10px] text-muted">Catatan tim</p>
          </div>
        </Link>

        {[
          { judul: "Tim", menu: TIM },
          { judul: "Klub", menu: KLUB },
        ].map((grup) => (
          <div key={grup.judul} className="mb-4">
            <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
              {grup.judul}
            </p>
            <nav className="flex flex-col gap-0.5">
              {grup.menu.map(({ href, label, Ikon }) => {
                const on = aktif(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
                      on ? "bg-brand-50 text-brand-700" : "text-ink/75 hover:bg-shell hover:text-ink"
                    }`}
                  >
                    <Ikon className="h-[18px] w-[18px]" />
                    <span className="truncate">{label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        ))}

        <p className="mt-auto px-3 pt-4 text-[10px] leading-relaxed text-muted">
          Satu klub. Data tersimpan di server aplikasi.
        </p>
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
