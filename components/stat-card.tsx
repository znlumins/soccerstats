export function StatCard({
  label,
  nilai,
  catatan,
  children,
}: {
  label: string;
  nilai: string;
  catatan?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="card flex flex-col p-4">
      <p className="text-xs font-medium text-muted">{label}</p>
      <p className="angka mt-2 text-2xl font-semibold text-ink">{nilai}</p>
      {catatan ? <p className="mt-0.5 text-xs text-muted">{catatan}</p> : null}
      {children ? <div className="mt-auto pt-3">{children}</div> : null}
    </div>
  );
}
