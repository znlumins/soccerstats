import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { before } from "node:test";

const berkasDb = path.join(os.tmpdir(), `soccerstats-test-${process.pid}.db`);
process.env.DB_PATH = berkasDb;
for (const ekstra of ["", "-wal", "-shm"]) {
  try {
    fs.rmSync(berkasDb + ekstra, { force: true });
  } catch {}
}

import { daftarTesData } from "./bantuan/uji-data.ts";

before(() => {
  // pastikan berkas lama hilang
  for (const ekstra of ["", "-wal", "-shm"]) {
    try {
      fs.rmSync(berkasDb + ekstra, { force: true });
    } catch {}
  }
});

daftarTesData();
