import { DAFTAR_POSISI, LABEL_POSISI, type Pemain } from "@/lib/data";

export function FormPemain({
  action,
  pemain,
}: {
  action: (formData: FormData) => Promise<void>;
  pemain?: Pemain;
}) {
  return (
    <form action={action} className="space-y-3">
      {pemain ? <input type="hidden" name="id" value={pemain.id} /> : null}

      <div>
        <label className="label" htmlFor="nama">
          Nama lengkap
        </label>
        <input
          id="nama"
          name="nama"
          required
          defaultValue={pemain?.nama}
          placeholder="Contoh: Rizky Pratama"
          className="input"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="nomor">
            Nomor punggung
          </label>
          <input
            id="nomor"
            name="nomor"
            type="number"
            inputMode="numeric"
            min={1}
            max={99}
            required
            defaultValue={pemain?.nomor}
            className="input"
          />
        </div>
        <div>
          <label className="label" htmlFor="posisi">
            Posisi
          </label>
          <select id="posisi" name="posisi" defaultValue={pemain?.posisi ?? "tengah"} className="input">
            {DAFTAR_POSISI.map((p) => (
              <option key={p} value={p}>
                {LABEL_POSISI[p]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="label" htmlFor="tanggal_lahir">
          Tanggal lahir
        </label>
        <input
          id="tanggal_lahir"
          name="tanggal_lahir"
          type="date"
          defaultValue={pemain?.tanggal_lahir}
          className="input"
        />
      </div>

      <div>
        <label className="label" htmlFor="telepon">
          Nomor HP
        </label>
        <input
          id="telepon"
          name="telepon"
          type="tel"
          inputMode="tel"
          defaultValue={pemain?.telepon}
          placeholder="Contoh: 0812-3456-7890"
          className="input"
        />
      </div>

      <div>
        <label className="label" htmlFor="catatan">
          Catatan pelatih / kondisi
        </label>
        <textarea
          id="catatan"
          name="catatan"
          rows={3}
          defaultValue={pemain?.catatan}
          placeholder="Contoh: pulih dari cedera ringan"
          className="input resize-y"
        />
        <p className="mt-1 text-xs text-muted">Opsional. Hanya terlihat oleh pelatih.</p>
      </div>

      <button type="submit" className="btn">
        {pemain ? "Simpan perubahan" : "Tambah ke skuad"}
      </button>
    </form>
  );
}
