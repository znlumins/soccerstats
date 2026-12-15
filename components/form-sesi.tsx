import type { Sesi } from "@/lib/data";

export function FormSesi({
  action,
  sesi,
}: {
  action: (formData: FormData) => Promise<void>;
  sesi?: Sesi;
}) {
  return (
    <form action={action} className="space-y-3">
      {sesi ? <input type="hidden" name="id" value={sesi.id} /> : null}

      <div>
        <label className="label" htmlFor="jenis">
          Jenis
        </label>
        <select id="jenis" name="jenis" defaultValue={sesi?.jenis ?? "latihan"} className="input">
          <option value="latihan">Latihan</option>
          <option value="pertandingan">Pertandingan</option>
        </select>
      </div>

      <div>
        <label className="label" htmlFor="musim">
          Musim
        </label>
        <input
          id="musim"
          name="musim"
          defaultValue={sesi?.musim ?? new Date().getFullYear().toString()}
          placeholder="2026"
          className="input"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="tanggal">
            Tanggal
          </label>
          <input
            id="tanggal"
            name="tanggal"
            type="date"
            required
            defaultValue={sesi?.tanggal}
            className="input"
          />
        </div>
        <div>
          <label className="label" htmlFor="jam">
            Jam
          </label>
          <input id="jam" name="jam" type="time" required defaultValue={sesi?.jam} className="input" />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="lokasi">
          Lokasi
        </label>
        <input
          id="lokasi"
          name="lokasi"
          required
          defaultValue={sesi?.lokasi}
          placeholder="Contoh: Lapangan Sempur"
          className="input"
        />
      </div>

      <div>
        <label className="label" htmlFor="lawan">
          Lawan
        </label>
        <input
          id="lawan"
          name="lawan"
          defaultValue={sesi?.lawan}
          placeholder="Isi untuk pertandingan"
          className="input"
        />
        <p className="mt-1 text-xs text-slate-500">Kosongkan kalau ini sesi latihan.</p>
      </div>

      <div>
        <label className="label" htmlFor="catatan">
          Catatan sesi
        </label>
        <textarea
          id="catatan"
          name="catatan"
          rows={3}
          defaultValue={sesi?.catatan}
          placeholder="Contoh: bawa rompi, fokus umpan pendek"
          className="input resize-y"
        />
        <p className="mt-1 text-xs text-muted">Opsional. Ikut terkirim saat dibagikan.</p>
      </div>

      <button type="submit" className="btn">
        {sesi ? "Simpan perubahan" : "Tambah ke jadwal"}
      </button>
    </form>
  );
}
