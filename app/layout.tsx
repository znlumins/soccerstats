import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Plus_Jakarta_Sans } from "next/font/google";
import { getKlub } from "@/lib/data";
import { Nav } from "@/components/nav";
import { PwaRegister } from "@/components/pwa-register";
import { formatTanggal, hariIni } from "@/lib/format";
import "./globals.css";
import { NAMA_APLIKASI } from "@/lib/app";

export const dynamic = "force-dynamic";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const skor = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-skor",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${NAMA_APLIKASI} — catatan tim sepak bola`,
  description: "Catatan skuad, jadwal, absensi, dan hasil pertandingan untuk klub amatir.",
};

export const viewport: Viewport = {
  themeColor: "#ea580c",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const klub = await getKlub();

  return (
    <html lang="id" className={`${sans.variable} ${skor.variable}`}>
      <body>
        <PwaRegister />
        <div className="flex min-h-screen">
          <Nav namaKlub={klub.nama} pelatih={klub.pelatih} tanggal={formatTanggal(hariIni())} />
          <div className="flex min-w-0 flex-1 flex-col">
            <header className="sticky top-0 z-10 border-b border-line bg-white/85 backdrop-blur md:hidden">
              <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3 md:px-8">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-[11px] font-bold text-white md:hidden">
                    {klub.nama.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                      Klub
                    </p>
                    <h1 className="truncate text-base font-semibold leading-tight">{klub.nama}</h1>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="hidden rounded-lg border border-line px-2.5 py-1 text-xs text-muted sm:inline">
                    {formatTanggal(hariIni())}
                  </span>
                  <span className="flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1 text-xs text-muted">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                    <span className="max-w-[110px] truncate">{klub.pelatih}</span>
                  </span>
                </div>
              </div>
            </header>

            <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-24 pt-4 md:px-8 md:pb-10 md:pt-6">
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}
