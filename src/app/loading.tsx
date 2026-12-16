export default function Loading() {
  return (
    <div className="bg-cream-100 pb-24 pt-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 animate-pulse">
        <div className="h-8 w-48 rounded-full bg-cream-200" />
        <div className="mt-4 h-12 w-96 max-w-full rounded-2xl bg-cream-200" />
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="rounded-3xl border border-charcoal-900/5 bg-cream-50 p-3"
            >
              <div className="aspect-[4/5] rounded-2xl bg-cream-200" />
              <div className="mt-4 h-5 w-3/4 rounded bg-cream-200" />
              <div className="mt-2 h-4 w-1/2 rounded bg-cream-200" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
