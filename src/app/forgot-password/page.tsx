import type { Metadata } from "next";
import { forgotPassword } from "@/app/actions/auth";

export const metadata: Metadata = { title: "Forgot Password" };
export const instant = false;

export default async function ForgotPasswordPage({ searchParams }: { searchParams: Promise<{ error?: string; success?: string }> }) {
  const params = await searchParams;
  return (
    <main className="flex-1 bg-[#f7f5f0] py-16 sm:py-20">
      <div className="container-shell max-w-md">
        <h1 className="font-display text-5xl">Reset password</h1>
        {params.error && <p className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{params.error}</p>}
        {params.success && <p className="mt-5 border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{params.success}</p>}
        <form action={forgotPassword} className="mt-8 border border-line bg-white p-6 sm:p-8">
          <label htmlFor="email" className="text-xs font-bold uppercase tracking-[0.12em]">Email address</label>
          <input id="email" name="email" type="email" required className="mt-2 h-12 w-full border border-line px-4 outline-none focus:border-gold" />
          <button type="submit" className="gold-button mt-6 w-full">Send reset link</button>
        </form>
      </div>
    </main>
  );
}
