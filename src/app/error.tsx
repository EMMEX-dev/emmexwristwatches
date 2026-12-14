"use client";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex flex-1 items-center bg-[#f7f5f0] py-20">
      <div className="container-shell max-w-2xl text-center">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold">Error</p>
        <h1 className="mt-3 font-display text-5xl">Something went wrong</h1>
        <button type="button" onClick={reset} className="gold-button mt-7">
          Try again
        </button>
      </div>
    </main>
  );
}
