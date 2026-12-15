import { Pool, types, type PoolClient } from "pg";

// COUNT dan SUM di Postgres kembali sebagai bigint (string). Ubah ke number.
types.setTypeParser(types.builtins.INT8, (nilai) => Number(nilai));
import type { AksesDb, HasilJalankan, Mungkin, Nilai } from "./akses-db.ts";

const globalForPg = globalThis as unknown as { __klubPool?: Pool };

function ambilPool(url: string): Pool {
  if (globalForPg.__klubPool) return globalForPg.__klubPool;
  const pool = new Pool({ connectionString: url });
  globalForPg.__klubPool = pool;
  return pool;
}

/**
 * Adapter Postgres.
 *
 * Query memakai penanda `$1, $2, ...` seperti biasa di Postgres. Karena `pg`
 * selalu async, semua pemanggil harus memakai `await`.
 */
export function aksesPostgres(url = process.env.DATABASE_URL): AksesDb {
  if (!url) {
    throw new Error("DATABASE_URL belum diisi, jadi Postgres tidak bisa dipakai.");
  }
  const pool = ambilPool(url);

  const buat = (eksekutor: Pick<Pool, "query">): AksesDb => {
    const akses: AksesDb = {
      dialek: "postgres",
      async semua<T>(sql: string, params: Nilai[] = []) {
        const hasil = await eksekutor.query(sql, params);
        return hasil.rows as T[];
      },
      async satu<T>(sql: string, params: Nilai[] = []) {
        const hasil = await eksekutor.query(sql, params);
        return hasil.rows[0] as T | undefined;
      },
      async jalankan(sql: string, params: Nilai[] = []): Promise<HasilJalankan> {
        const hasil = await eksekutor.query(sql, params);
        const baris = hasil.rows[0] as { id?: number } | undefined;
        return {
          perubahan: hasil.rowCount ?? 0,
          id: typeof baris?.id === "number" ? baris.id : null,
        };
      },
      async eksekusi(sql: string) {
        await eksekutor.query(sql);
      },
      async transaksi<T>(kerja: (db: AksesDb) => Mungkin<T>) {
        const client = await pool.connect();
        try {
          await client.query("BEGIN");
          const hasil = await kerja(buat(client as PoolClient));
          await client.query("COMMIT");
          return hasil;
        } catch (galat) {
          await client.query("ROLLBACK");
          throw galat;
        } finally {
          client.release();
        }
      },
      async tutup() {
        await pool.end();
        // Buang dari cache supaya pemakaian berikutnya membuat pool baru.
        if (globalForPg.__klubPool === pool) delete globalForPg.__klubPool;
      },
    };
    return akses;
  };

  return buat(pool);
}
