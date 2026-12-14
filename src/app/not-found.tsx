import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center bg-[#f7f5f0] py-20">
      <div className="container-shell max-w-2xl text-center">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold">404</p>
        <h1 className="mt-3 font-display text-5xl">Page not found</h1>
        <p className="mt-5 text-sm leading-7 text-muted">
          The page you requested does not exist or may have moved.
        </p>
        <Link href="/" className="gold-button mt-7">Return home</Link>
      </div>
    </main>
  );
}
