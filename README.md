# Soccerstats

Aplikasi web untuk mencatat kegiatan klub sepak bola amatir: skuad, jadwal latihan dan pertandingan, absensi pemain, hasil pertandingan, statistik, klasemen, kabar, galeri foto, dan info klub.

Semua data disimpan di satu berkas SQLite di komputer sendiri (`data/klub.db`). Tidak ada akun, login, atau layanan awan.

## Fitur

| Halaman | Isi |
| --- | --- |
| `/` Dasbor | Sesi berikutnya, rekor pertandingan, persentase kehadiran, komposisi skuad, daftar sesi terakhir |
| `/skuad` | Daftar pemain dengan saring per posisi, tambah/ubah/hapus pemain, halaman detail pemain |
| `/jadwal` | Jadwal latihan dan pertandingan, tombol isi absensi, ubah, dan bagikan ke WhatsApp |
| `/absensi` | Rekap kehadiran per sesi dan per pemain (hadir, izin, sakit, tanpa kabar) |
| `/pertandingan` | Hasil laga dengan skor, pencetak gol, dan kartu, plus rekap hasil |
| `/statistik` | Gol, kartu, dan kehadiran tiap pemain, unduh CSV |
| `/klasemen` | Tabel klasemen dengan poin dan selisih gol, kelola baris klasemen |
| `/kabar` | Pengumuman klub, bagikan ke WhatsApp |
| `/galeri` | Unggah dan hapus foto (JPG, PNG, WebP, GIF, maksimal 6 MB) |
| `/info` | Nama klub, pelatih, dan kota; unduh cadangan database |

Tambahan:

- Tata letak responsif: sidebar di layar `md` ke atas, nav bawah di layar kecil.
- Sidebar bisa diringkas menjadi ikon. Tombolnya ada di kepala sidebar, atau tekan `Ctrl+B` / `Cmd+B` / `[`. Pilihan disimpan di `localStorage` dengan kunci `sidebar-ringkas`.
- Cadangan database: `GET /api/cadangan` mengunduh salinan aman (`db.backup`) bernama `klub-kita-YYYY-MM-DD.db`.
- Ekspor CSV: `GET /api/ekspor` mengunduh `rekap-pemain-YYYY-MM-DD.csv` (UTF-8 dengan BOM, siap dibuka di Excel).
- Berkas foto disajikan lewat `GET /api/galeri/[berkas]`.

## Teknologi

- Next.js 15 (App Router) dan React 19
- TypeScript
- Tailwind CSS 3, konfigurasi di `tailwind.config.ts`
- `better-sqlite3` untuk database lokal
- Server Actions untuk semua operasi tulis
- `next/font/google`: Plus Jakarta Sans (teks) dan Barlow Condensed (angka skor)

## Menjalankan

Prasyarat: Node.js 20 atau lebih baru, dan alat build C++ untuk `better-sqlite3` (di Windows biasanya ikut terpasang bersama Visual Studio Build Tools).

```bash
npm install
npm run dev      # http://localhost:3000
```

Perintah lain:

```bash
npm run build    # build produksi
npm run start    # jalankan hasil build
npx tsc --noEmit # cek tipe tanpa menulis berkas
```

Saat pertama dijalankan, aplikasi membuat `data/klub.db`, tabelnya, dan data contoh: 1 klub, 16 pemain, 3 latihan, 2 pertandingan, absensi, gol, kartu, 2 kabar, dan 6 baris klasemen.

Pemberian data contoh hanya terjadi sekali. Penandanya disimpan di tabel `meta` dengan kunci `seed`. Jadi kalau semua pemain atau kabar dihapus, data contoh tidak muncul lagi. Database lama yang sudah berisi data hanya ditandai, tanpa ditambah contoh baru.

Ingin mulai dari kosong? Hentikan server, hapus folder `data/`, lalu jalankan lagi.

## Struktur folder

```
app/
  layout.tsx            Kerangka: sidebar/nav bawah, kepala halaman mobile, main
  page.tsx              Dasbor
  globals.css           Kelas dasar (html, body) dan kelas komponen (.card, .btn, ...)
  absensi/              Daftar sesi, halaman absensi per sesi, actions.ts
  skuad/                Daftar pemain, detail pemain, actions.ts
  jadwal/               Jadwal, detail sesi, actions.ts
  pertandingan/         Daftar laga, detail laga (gol, kartu), actions.ts
  statistik/            Rekap statistik pemain
  klasemen/             Tabel klasemen, kelola baris, actions.ts
  kabar/                Pengumuman, actions.ts
  galeri/               Unggah dan hapus foto, actions.ts
  info/                 Data klub, actions.ts
  lainnya/              Menu tambahan untuk layar kecil
  api/
    cadangan/route.ts   Unduh salinan database
    ekspor/route.ts     Unduh CSV statistik pemain
    galeri/[berkas]/    Sajikan berkas foto
components/
  nav.tsx               Sidebar dan nav bawah
  daftar-skuad.tsx      Daftar pemain dengan chip saring
  form-pemain.tsx       Form tambah/ubah pemain
  form-sesi.tsx         Form tambah/ubah sesi
  hapus-button.tsx      Tombol hapus dengan konfirmasi
  pesan-banner.tsx      Pesan sukses dan galat dari URL
  stat-card.tsx         Kartu angka dasbor
  tombol-bagikan-wa.tsx Tombol salin dan bagikan WhatsApp
  icons.tsx, logo.tsx   Ikon dan logo SVG
lib/
  db.ts                 Buka database, skema, migrasi kolom, data contoh
  data.ts               Tipe data dan semua query baca/tulis
  format.ts             Tanggal, jam, umur, persentase (zona waktu Asia/Jakarta)
  bagikan.ts            Teks untuk WhatsApp
data/                   Dibuat saat jalan, tidak masuk git
```

## Alur data

1. Halaman server memanggil fungsi di `lib/data.ts`.
2. `lib/data.ts` memakai `getDb()` dari `lib/db.ts`. Satu koneksi dipakai ulang lewat `globalThis`, jadi mode dev tidak membuka koneksi baru tiap muat ulang.
3. Aksi tulis ada di `actions.ts` tiap folder. Sesudah menulis, aksi memanggil `revalidatePath` lalu `redirect` dengan pesan di URL, yang dibaca `components/pesan-banner.tsx`.
4. Semua halaman dijalankan dinamis (`force-dynamic`), karena isinya bergantung pada data dan tanggal hari ini.

## Skema database

Berkas: `data/klub.db` (mode WAL, `foreign_keys` aktif).

| Tabel | Kolom penting |
| --- | --- |
| `club` | `id` (selalu 1), `nama`, `pelatih`, `kota` |
| `players` | `nama`, `nomor`, `posisi` (`kiper`/`bek`/`tengah`/`penyerang`), `tanggal_lahir`, `telepon`, `catatan` |
| `events` | `jenis` (`latihan`/`pertandingan`), `tanggal`, `jam`, `lokasi`, `lawan`, `catatan`, `skor_kita`, `skor_lawan` |
| `attendance` | `event_id`, `player_id`, `status` (`hadir`/`izin`/`sakit`/`tanpa_kabar`), kunci utama gabungan |
| `goals` | `event_id`, `player_id`, `menit` |
| `cards` | `event_id`, `player_id`, `warna` (`kuning`/`merah`), `menit` |
| `news` | `judul`, `isi`, `tanggal` |
| `gallery` | `judul`, `berkas`, `tanggal` |
| `standings` | `tim`, `jumlah_main`, `menang`, `seri`, `kalah`, `gol_masuk`, `gol_bobol` |
| `meta` | `kunci`, `nilai` (penanda `seed`) |

Aturan penting:

- Menghapus sesi atau pemain ikut menghapus absensi, gol, dan kartu terkait (`ON DELETE CASCADE`).
- Klasemen diurutkan dari poin (`menang * 3 + seri`), lalu selisih gol, lalu gol masuk, lalu nama tim.
- Tanggal disimpan sebagai teks `YYYY-MM-DD`. `lib/format.ts` menolak tanggal yang tidak ada di kalender, misalnya 31 Februari.
- "Hari ini" selalu dihitung di zona `Asia/Jakarta`, bukan zona waktu server.

## Tampilan

- Skala teks dasar: `font-size: clamp(16px, 8px + 0.75vw, 20px)` pada `html`. Di layar sempit 16 px, di 1600 px menjadi 20 px.
- `scrollbar-gutter: stable` pada `html` menyediakan ruang batang gulir tetap, jadi posisi isi tidak bergeser antara halaman panjang dan pendek.
- Titik tukar sidebar ke nav bawah: 768 px (`md`). Lebar isi yang berkurang karena ruang batang gulir tidak menggeser titik ini.
- Kelas komponen bersama ada di `app/globals.css`: `.card`, `.judul-halaman`, `.input`, `.btn`, `.btn-kecil`, `.btn-bahaya`, `.badge`, `.pesan`, `.pesan-galat`, `.baris-tabel`, `.skor`, dan lain-lain.
- Warna merek: oranye `brand-500` `#f97316` sampai `brand-800` `#9a3412`. Teks `ink` `#1b1b19`, abu `muted` `#767671`, garis `line` `#e8e8e2`, latar `shell` `#f6f6f3`.
- Semua teks antarmuka memakai bahasa Indonesia.

## Unggah foto

- Format: JPG, PNG, WebP, GIF.
- Ukuran maksimal 6 MB per foto.
- Berkas disimpan di `data/galeri/` dengan nama unik (stempel waktu + UUID pendek).
- Batas badan Server Action 8 MB, diatur di `next.config.ts`.

## Konfigurasi

| Variabel | Arti |
| --- | --- |
| `ALLOWED_ORIGINS` | Origin tambahan untuk Server Action, dipisah koma. Contoh: `192.168.1.9:3000,klub.contoh.id` |

Origin bawaan yang diizinkan: `localhost:3000`, `127.0.0.1:3000`, dan `*.freebuff.site`.

## Cadangan dan pemulihan

- Unduh cadangan dari halaman **Info Klub** atau `GET /api/cadangan`.
- Untuk memulihkan: hentikan server, ganti `data/klub.db` dengan berkas cadangan (hapus juga `klub.db-wal` dan `klub.db-shm`), lalu jalankan lagi.
- Mode Postgres: cadangan berupa JSON. Pulihkan ke database kosong dengan `DATABASE_URL=postgresql://... node --experimental-strip-types scripts/pulihkan-dari-json.ts cadangan.json`. Skrip membuat skema, menyalin semua baris dengan id lama, lalu membandingkan jumlah baris tiap tabel.
- Skrip pemulihan berhenti bila tabel tujuan sudah berisi. Isi `TIMPA=1` kalau memang mau menimpa.
- Foto tidak ikut dalam berkas cadangan, karena foto disimpan di folder `data/galeri/`. Salin folder itu terpisah.

## Tes

- `npm test` menjalankan semua tes. Tes SQLite jalan tanpa persiapan.
- Tes Postgres dilewati bila `TEST_DATABASE_URL` kosong. Isi dengan database uji, lalu jalankan ulang:

```bash
TEST_DATABASE_URL=postgresql://postgres@127.0.0.1:5432/soccerstats_test npm test
```

- Nama database uji harus memuat `test`. Tes mengosongkan skema `public` di database itu, jadi jangan arahkan ke database asli.

## Catatan

- Folder `data/`, `node_modules/`, `.next/`, `*.tsbuildinfo`, dan `next-env.d.ts` tidak masuk git.
- Aplikasi ini tidak punya login. Jalankan di komputer sendiri atau di jaringan lokal, jangan dibuka ke internet tanpa lapisan autentikasi.
