import type { Metadata } from "next";
import Link from "next/link";
import { login } from "@/app/actions/auth";
import { PasswordInput } from "@/components/password-input";

export const metadata: Metadata = { title: "Login" };
export const instant = false;

type LoginProps = { searchParams: Promise<{ error?: string; success?: string; next?: string }> };

export default async function LoginPage({ searchParams }: LoginProps) {
  const params = await searchParams;
  return (
    <main className="flex-1 bg-[#f7f5f0] py-16 sm:py-20">
      <div className="container-shell max-w-md">
        <h1 className="font-display text-5xl">Welcome back</h1>
        {params.error && <p className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{params.error}</p>}
        {params.success && <p className="mt-5 border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{params.success}</p>}
        <form action={login} className="mt-8 border border-line bg-white p-6 sm:p-8">
          {params.next && <input type="hidden" name="next" value={params.next} />}
          <div>
            <label htmlFor="email" className="text-xs font-bold uppercase tracking-[0.12em]">Email address</label>
            <input id="email" name="email" type="email" required className="mt-2 h-12 w-full border border-line px-4 outline-none focus:border-gold" />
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
            <Link href="/forgot-password" className="text-xs font-bold uppercase tracking-[0.12em] text-gold">
              Forgot password?
            </Link>
          </div>
          <button type="submit" className="gold-button mt-7 w-full">Sign in</button>
          <p className="mt-5 text-center text-sm text-muted">
            New to Emmexwristwatches? <Link href="/signup" className="font-bold text-[#111111] underline underline-offset-4">Create an account</Link>
          </p>
        </form>
      </div>
    </main>
  );
}
