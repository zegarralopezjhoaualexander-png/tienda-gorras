export default function AdminLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="space-y-6"
    >
      <span className="sr-only">Cargando panel...</span>
      <div className="animate-pulse space-y-6">
        <div className="h-8 w-52 rounded-full bg-borde" />
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="h-28 rounded-3xl bg-borde/70" />
          <div className="h-28 rounded-3xl bg-borde/70" />
          <div className="h-28 rounded-3xl bg-borde/70" />
        </div>
        <div className="h-64 rounded-3xl bg-borde/60" />
      </div>
    </div>
  );
}
