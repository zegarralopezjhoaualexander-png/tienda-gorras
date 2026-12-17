export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8"
    >
      <span className="sr-only">Cargando contenido...</span>
      <div className="animate-pulse space-y-8">
        <div className="space-y-3">
          <div className="h-3 w-28 rounded-full bg-borde" />
          <div className="h-10 w-2/3 max-w-md rounded-2xl bg-borde" />
          <div className="h-4 w-full max-w-xl rounded-full bg-borde/80" />
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-3xl border border-borde bg-superficie"
            >
              <div className="aspect-[4/3] w-full bg-borde/70" />
              <div className="space-y-3 p-5">
                <div className="h-3 w-20 rounded-full bg-borde" />
                <div className="h-5 w-3/4 rounded-full bg-borde" />
                <div className="h-8 w-28 rounded-full bg-borde" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
