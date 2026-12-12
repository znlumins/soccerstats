import Link from "next/link";
import {
  IkonBola,
  IkonGaleri,
  IkonInfo,
  IkonKabar,
  IkonKlasemen,
  IkonPanah,
  IkonStatistik,
} from "@/components/icons";

export const dynamic = "force-dynamic";
export const metadata = { title: "Menu lainnya — Klub Kita" };

const MENU = [
  { href: "/pertandingan", label: "Pertandingan", ket: "Skor, gol, dan kartu", Ikon: IkonBola },
  { href: "/statistik", label: "Statistik", ket: "Gol, kartu, dan kehadiran", Ikon: IkonStatistik },
  { href: "/klasemen", label: "Klasemen", ket: "Papan liga manual", Ikon: IkonKlasemen },
  { href: "/kabar", label: "Kabar", ket: "Pengumuman untuk tim", Ikon: IkonKabar },
  { href: "/galeri", label: "Galeri", ket: "Foto latihan dan laga", Ikon: IkonGaleri },
  { href: "/info", label: "Info Klub", ket: "Nama klub dan pelatih", Ikon: IkonInfo },
];

export default function HalamanLainnya() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="judul-halaman">Menu lainnya</h2>
        <p className="subjudul">Semua fitur di luar menu utama.</p>
      </div>

      <div className="card overflow-hidden">
        <ul className="divide-y divide-line">
          {MENU.map(({ href, label, ket, Ikon }) => (
            <li key={href}>
              <Link href={href} className="baris-tabel hover:bg-shell">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-shell text-ink">
                  <Ikon className="h-[18px] w-[18px]" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{label}</p>
                  <p className="truncate text-xs text-muted">{ket}</p>
                </div>
                <IkonPanah className="h-4 w-4 shrink-0 text-muted" />
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <p className="text-xs text-muted">
        Menu utama ada di bilah bawah: Dasbor, Skuad, Jadwal, Absensi, dan Lainnya.
      </p>
    </div>
  );
}
