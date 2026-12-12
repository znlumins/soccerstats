"use client";

export function HapusButton({
  label = "Hapus",
  konfirmasi = "Hapus data ini? Tidak bisa dibatalkan.",
}: {
  label?: string;
  konfirmasi?: string;
}) {
  return (
    <button
      type="submit"
      className="btn-bahaya"
      onClick={(e) => {
        if (!window.confirm(konfirmasi)) e.preventDefault();
      }}
    >
      {label}
    </button>
  );
}
