export function FilterMusim({
  musim,
  daftarMusim,
  lihat,
}: {
  musim?: string;
  daftarMusim: string[];
  lihat?: string;
}) {
  if (daftarMusim.length <= 1) return null;

  return (
    <form method="get" className="card flex items-center gap-2 p-3">
      {lihat ? <input type="hidden" name="lihat" value={lihat} /> : null}
      <label className="text-xs font-medium text-muted" htmlFor="musim">
        Musim
      </label>
      <select
        id="musim"
        name="musim"
        defaultValue={musim ?? ""}
        className="input"
      >
        <option value="">Semua</option>
        {daftarMusim.map((m) => (
          <option key={m} value={m}>
            {m}
          </option>
        ))}
      </select>
      <button type="submit" className="btn-kecil">
        Terapkan
      </button>
    </form>
  );
}