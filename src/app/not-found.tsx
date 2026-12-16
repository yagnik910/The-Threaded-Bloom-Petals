import Link from "next/link";
import { Flame } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[80vh] items-center justify-center bg-cream-100 px-4 pt-24 text-center">
      <div className="max-w-md rounded-3xl border border-charcoal-900/10 bg-cream-50 p-10 shadow-card">
        <Flame className="mx-auto h-10 w-10 text-gold-500 animate-flicker" />
        <p className="mt-4 font-mono text-xs uppercase tracking-[0.26em] text-rose-deep">
          404 · Page Not Found
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-charcoal-900">
          This wick hasn&apos;t been lit yet
        </h1>
        <p className="mt-2 text-sm text-charcoal-700">
          The page you&apos;re looking for may have moved or sold out for the season.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/"
            className="rounded-full bg-charcoal-900 px-6 py-3 text-xs font-medium text-cream-50 hover:bg-rose-deep"
          >
            Back Home
          </Link>
          <Link
            href="/candles"
            className="rounded-full border border-charcoal-900/20 px-6 py-3 text-xs font-medium text-charcoal-900"
          >
            Shop Candles
          </Link>
        </div>
      </div>
    </div>
  );
}
