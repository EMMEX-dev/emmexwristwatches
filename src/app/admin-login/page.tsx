import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { adminLogin } from "@/app/actions/auth";
import { PasswordInput } from "@/components/password-input";

export const metadata: Metadata = { title: "Admin Sign In" };
export const instant = false;

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="flex flex-1 items-center bg-[#f1eee8] py-12 sm:py-16">
      <div className="container-shell max-w-5xl">
        <div className="grid overflow-hidden border border-line bg-white shadow-[0_24px_70px_rgba(17,17,17,0.12)] md:grid-cols-[0.9fr_1.1fr]">
          <section className="relative hidden min-h-[560px] flex-col justify-between overflow-hidden bg-[#111111] p-10 text-white md:flex lg:p-14">
            <div className="absolute -right-24 -top-20 h-80 w-80 rounded-full border border-gold/20" />
            <div className="absolute -right-12 -top-8 h-56 w-56 rounded-full border border-gold/30" />
            <div className="relative">
              <p className="text-xs font-bold tracking-[0.28em] text-gold">EMMEX</p>
              <p className="mt-2 text-[10px] tracking-[0.24em] text-white/55">
                LUXURY WRISTWATCHES
              </p>
            </div>
            <div className="relative max-w-sm">
              <ShieldCheck size={30} strokeWidth={1.3} className="text-gold" />
              <p className="mt-7 text-[10px] font-bold uppercase tracking-[0.24em] text-gold">
                Restricted access
              </p>
              <h1 className="mt-4 font-display text-4xl leading-tight lg:text-5xl">
                The details behind every timepiece.
              </h1>
              <p className="mt-5 text-sm leading-6 text-white/60">
                Sign in to manage products, orders, and your Emmex storefront.
              </p>
            </div>
            <p className="relative text-[10px] uppercase tracking-[0.18em] text-white/40">
              Authorized administrators only
            </p>
          </section>

          <section className="flex min-h-[560px] flex-col justify-center p-7 sm:p-12 lg:p-16">
            <Link
              href="/"
              className="mb-10 inline-flex w-fit items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-muted transition-colors hover:text-[#111111] md:mb-14"
            >
              <ArrowLeft size={15} />
              Back to storefront
            </Link>

            <div className="mb-8 md:hidden">
              <p className="text-xs font-bold tracking-[0.28em] text-gold">EMMEX</p>
              <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.18em] text-muted">
                Administrator portal
              </p>
            </div>

            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-gold">
              Administrator portal
            </p>
            <h2 className="mt-3 font-display text-4xl">Admin sign in</h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              Use your authorized administrator account to continue.
            </p>

            {params.error && (
              <p
                role="alert"
                className="mt-6 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {params.error}
              </p>
            )}

            <form action={adminLogin} className="mt-8">
              <div>
                <label
                  htmlFor="email"
                  className="text-xs font-bold uppercase tracking-[0.12em]"
                >
                  Administrator email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  required
                  className="mt-2 h-12 w-full border border-line px-4 outline-none focus:border-gold"
                />
              </div>
              <div className="mt-5">
                <PasswordInput
                  id="password"
                  name="password"
                  label="Password"
                  autoComplete="current-password"
                />
              </div>
              <div className="mt-4 flex justify-end">
                <Link
                  href="/forgot-password"
                  className="text-xs font-bold uppercase tracking-[0.12em] text-gold"
                >
                  Forgot password?
                </Link>
              </div>
              <button type="submit" className="gold-button mt-7 w-full">
                Sign in to admin
              </button>
            </form>

            <p className="mt-6 border-t border-line pt-5 text-xs leading-5 text-muted">
              This area is restricted. Customer accounts cannot access the admin
              dashboard.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
