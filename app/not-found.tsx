import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-[70vh] bg-ivory-200 px-6 py-24 text-center">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-gold-600">
        Pangarkar Prism
      </p>
      <h1 className="font-serif text-4xl text-forest-900 sm:text-5xl">
        Page Not Found
      </h1>
      <p className="mx-auto mt-5 max-w-md text-sm font-light leading-relaxed text-forest-600">
        This page could not be found. Return to the boutique to explore our collections.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex rounded border border-gold-500/70 bg-ivory-100 px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-forest-900 transition-colors hover:bg-forest-900 hover:text-ivory-100"
      >
        Return Home
      </Link>
    </main>
  );
}
