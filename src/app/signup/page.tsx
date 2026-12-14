import type { Metadata } from "next";
import Link from "next/link";
import { signup } from "@/app/actions/auth";
import { PasswordInput } from "@/components/password-input";

export const metadata: Metadata = { title: "Create Account" };
export const instant = false;

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ error?: string; success?: string }> }) {
  const params = await searchParams;
  return (
    <main className="flex-1 bg-[#f7f5f0] py-16 sm:py-20">
      <div className="container-shell max-w-lg">
        <h1 className="font-display text-5xl">Create account</h1>
        {params.error && <p className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{params.error}</p>}
        {params.success && <p className="mt-5 border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{params.success}</p>}
        <form action={signup} className="mt-8 grid gap-5 border border-line bg-white p-6 sm:p-8">
          <div>
            <label htmlFor="fullName" className="text-xs font-bold uppercase tracking-[0.12em]">Full name</label>
            <input id="fullName" name="fullName" required className="mt-2 h-12 w-full border border-line px-4 outline-none focus:border-gold" />
          </div>
          <div>
            <label htmlFor="phone" className="text-xs font-bold uppercase tracking-[0.12em]">Phone number</label>
            <input id="phone" name="phone" type="tel" required className="mt-2 h-12 w-full border border-line px-4 outline-none focus:border-gold" />
          </div>
          <div>
            <label htmlFor="email" className="text-xs font-bold uppercase tracking-[0.12em]">Email address</label>
            <input id="email" name="email" type="email" required className="mt-2 h-12 w-full border border-line px-4 outline-none focus:border-gold" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <PasswordInput id="password" name="password" label="Password" />
            <PasswordInput id="confirmPassword" name="confirmPassword" label="Confirm password" />
          </div>
          <button type="submit" className="gold-button mt-2 w-full">Create account</button>
          <p className="text-center text-sm text-muted">
            Already have an account? <Link href="/login" className="font-bold text-[#111111] underline underline-offset-4">Sign in</Link>
          </p>
        </form>
      </div>
    </main>
  );
}
