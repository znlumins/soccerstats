import { aksesPostgres } from "./akses-db-postgres.ts";
import { getDb } from "./db.ts";
import type { Database as BetterSqlite3 } from "better-sqlite3";

/** Nilai yang boleh dipakai sebagai parameter query. */
export type Nilai = string | number | null;

/** Hasil bisa langsung dipakai (SQLite) atau berupa Promise (Postgres). */
export type Mungkin<T> = T | Promise<T>;

export type HasilJalankan = {
  /** Jumlah baris yang berubah. */
  perubahan: number;
  /** Id baris baru bila query memakai RETURNING atau insert SQLite. */
  id: number | null;
};

/**
 * Lapisan akses data.
 *
 * Query ditulis dengan penanda `$1, $2, ...` seperti di Postgres. Adapter
 * SQLite menerjemahkannya sendiri, jadi satu query jalan di dua dialek.
 *
 * Semua kode pemanggil memakai `await`. Untuk SQLite hasilnya langsung, jadi
 * `await` tidak berpengaruh.
 */
export type AksesDb = {
  dialek: "sqlite" | "postgres";
  /** Banyak baris. */
  semua<T>(sql: string, params?: Nilai[]): Mungkin<T[]>;
  /** Satu baris, atau undefined. */
  satu<T>(sql: string, params?: Nilai[]): Mungkin<T | undefined>;
  /** INSERT/UPDATE/DELETE. */
  jalankan(sql: string, params?: Nilai[]): Mungkin<HasilJalankan>;
  /** Beberapa perintah sekaligus, tanpa parameter. */
  eksekusi(sql: string): Mungkin<void>;
  /** Jalankan kerja dalam satu transaksi. */
  transaksi<T>(kerja: (db: AksesDb) => Mungkin<T>): Mungkin<T>;
  tutup(): Mungkin<void>;
};

/**
 * Ubah `$1, $2, ...` menjadi `?` untuk SQLite.
 *
 * Urutan parameter ikut dirapikan, termasuk bila satu penanda dipakai dua kali.
 */
export function kePenandaSqlite(sql: string, params: Nilai[]): [string, Nilai[]] {
  const urutan: number[] = [];
  const teks = sql.replace(/\$(\d+)/g, (_, nomor: string) => {
    urutan.push(Number(nomor) - 1);
    return "?";
  });
  if (urutan.length === 0) return [sql, params];
  return [teks, urutan.map((i) => params[i] ?? null)];
}

/** Adapter untuk database SQLite yang sudah dipakai aplikasi. */
export function aksesSqlite(db: BetterSqlite3 = getDb()): AksesDb {
  const akses: AksesDb = {
    dialek: "sqlite",
    semua<T>(sql: string, params: Nilai[] = []) {
      const [perintah, nilai] = kePenandaSqlite(sql, params);
      return db.prepare(perintah).all(nilai) as T[];
    },
    satu<T>(sql: string, params: Nilai[] = []) {
      const [perintah, nilai] = kePenandaSqlite(sql, params);
      return db.prepare(perintah).get(nilai) as T | undefined;
    },
    jalankan(sql: string, params: Nilai[] = []) {
      const [perintah, nilai] = kePenandaSqlite(sql, params);
      const hasil = db.prepare(perintah).run(nilai);
      // RETURNING id mengembalikan baris, jadi id bisa diambil dari situ.
      const baris = Array.isArray(hasil) ? undefined : hasil;
      return {
        perubahan: baris?.changes ?? 0,
        id: baris?.lastInsertRowid == null ? null : Number(baris.lastInsertRowid),
      };
    },
    eksekusi(sql: string) {
      db.exec(sql);
    },
    transaksi<T>(kerja: (db: AksesDb) => Mungkin<T>) {
      // better-sqlite3 sinkron, tapi kerja boleh async: hasilnya ditunggu
      // sebelum COMMIT. Selama menunggu tidak ada I/O lain yang menyela.
      db.exec("BEGIN");
      try {
        const hasil = kerja(akses);
        if (hasil instanceof Promise) {
          return hasil.then(
            (nilai) => {
              db.exec("COMMIT");
              return nilai;
            },
            (galat) => {
              db.exec("ROLLBACK");
              throw galat;
            },
          );
        }
        db.exec("COMMIT");
        return hasil as T;
      } catch (galat) {
        db.exec("ROLLBACK");
        throw galat;
      }
    },
    tutup() {
      // Koneksi SQLite dipakai bersama lewat getDb(); jangan ditutup di sini.
    },
  };
  return akses;
}

/**
 * Adapter yang dipakai aplikasi saat ini.
 *
 * Dialek dipilih lewat env: DB_DIALEK=postgres memakai Postgres, selain itu SQLite.
 */
let persiapanPostgres: Promise<void> | undefined;

/** Postgres: pastikan skema dan seed siap sebelum query pertama. */
function aksesPostgresSiap(): AksesDb {
  const dasar = aksesPostgres();
  if (!persiapanPostgres) {
    persiapanPostgres = import("./skema-postgres.ts").then((m) => m.siapkanPostgres(dasar));
  }
  const siap = () => persiapanPostgres as Promise<void>;

  return {
    dialek: "postgres",
    async semua<T>(sql: string, params?: Nilai[]) {
      await siap();
      return dasar.semua<T>(sql, params);
    },
    async satu<T>(sql: string, params?: Nilai[]) {
      await siap();
      return dasar.satu<T>(sql, params);
    },
    async jalankan(sql: string, params?: Nilai[]) {
      await siap();
      return dasar.jalankan(sql, params);
    },
    async eksekusi(sql: string) {
      await siap();
      return dasar.eksekusi(sql);
    },
    async transaksi<T>(kerja: (db: AksesDb) => Mungkin<T>) {
      await siap();
      return dasar.transaksi(kerja);
    },
    async tutup() {
      await dasar.tutup();
      persiapanPostgres = undefined;
    },
  };
}

export function getAksesDb(): AksesDb {
  if (process.env.DB_DIALEK === "postgres") {
    return aksesPostgresSiap();
  }
  return aksesSqlite();
}
