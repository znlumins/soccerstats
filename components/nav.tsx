"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IkonAbsensi, IkonBola, IkonBeranda, IkonJadwal, IkonSkuad } from "./icons";

const MENU = [
  { href: "/", label: "Dasbor", Ikon: IkonBeranda },
  { href: "/skuad", label: "Skuad", Ikon: IkonSkuad },
  { href: "/jadwal", label: "Jadwal", Ikon: IkonJadwal },
  { href: "/absensi", label: "Absensi", Ikon: IkonAbsensi },
  { href: "/pertandingan", label: "Tanding", Ikon: IkonBola },
];

export function Nav() {
  const pathname = usePathname();
  const aktif = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      {/* Sidebar desktop */}
      <aside className="sticky top-0 hidden h-screen w-[76px] shrink-0 flex-col items-center border-r border-line bg-white py-4 md:flex">
        <div className="mb-6 flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
          <IkonBola className="h-5 w-5" />
        </div>
        <nav className="flex w-full flex-col items-center gap-1.5">
          {MENU.map(({ href, label, Ikon }) => {
            const on = aktif(href);
            return (
              <Link
                key={href}
                href={href}
                title={label}
                aria-label={label}
                className={`relative flex h-11 w-11 items-center justify-center rounded-xl transition ${
                  on
                    ? "bg-brand-50 text-brand-600"
                    : "text-muted hover:bg-shell hover:text-ink"
                }`}
              >
                {on ? (
                  <span className="absolute -left-[17px] h-6 w-[3px] rounded-r-full bg-brand-600" />
                ) : null}
                <Ikon />
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Navigasi bawah untuk HP */}
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        <ul className="mx-auto flex max-w-lg">
          {MENU.map(({ href, label, Ikon }) => {
            const on = aktif(href);
            return (
              <li key={href} className="flex-1">
                <Link
                  href={href}
                  className={`flex flex-col items-center gap-0.5 py-2 text-[10px] font-semibold ${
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
