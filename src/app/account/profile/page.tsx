import type { Metadata } from "next";
import { getProfile, getSession } from "@/lib/auth";
import { updatePassword, updateProfile } from "@/app/actions/account";

export const metadata: Metadata = { title: "Profile" };
export const instant = false;

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ error?: string; success?: string }> }) {
  const [profile, user, params] = await Promise.all([getProfile(), getSession(), searchParams]);
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {(params.error || params.success) && (
        <p className={`lg:col-span-2 border px-4 py-3 text-sm ${params.error ? "border-red-200 bg-red-50 text-red-700" : "border-emerald-200 bg-emerald-50 text-emerald-700"}`}>
          {params.error ?? params.success}
        </p>
      )}
      <form action={updateProfile} className="border border-line bg-white p-6">
        <h2 className="font-display text-3xl">Profile details</h2>
        <div className="mt-6">
          <label htmlFor="fullName" className="text-xs font-bold uppercase tracking-[0.12em]">Full name</label>
          <input id="fullName" name="fullName" defaultValue={profile?.full_name ?? ""} required className="mt-2 h-12 w-full border border-line px-4" />
        </div>
        <div className="mt-5">
          <label htmlFor="phone" className="text-xs font-bold uppercase tracking-[0.12em]">Phone number</label>
          <input id="phone" name="phone" type="tel" defaultValue={profile?.phone ?? ""} className="mt-2 h-12 w-full border border-line px-4" />
        </div>
        <div className="mt-5">
          <label className="text-xs font-bold uppercase tracking-[0.12em]">Email address</label>
          <p className="mt-2 h-12 flex items-center border border-line bg-zinc-50 px-4 text-sm text-muted">{user?.email}</p>
        </div>
        <button type="submit" className="gold-button mt-6">Save changes</button>
      </form>
      <form action={updatePassword} className="border border-line bg-white p-6">
        <h2 className="font-display text-3xl">Change password</h2>
        <div className="mt-6">
          <label htmlFor="password" className="text-xs font-bold uppercase tracking-[0.12em]">New password</label>
          <input id="password" name="password" type="password" minLength={8} required className="mt-2 h-12 w-full border border-line px-4" />
        </div>
        <div className="mt-5">
          <label htmlFor="confirmPassword" className="text-xs font-bold uppercase tracking-[0.12em]">Confirm password</label>
          <input id="confirmPassword" name="confirmPassword" type="password" minLength={8} required className="mt-2 h-12 w-full border border-line px-4" />
        </div>
        <button type="submit" className="gold-button mt-6">Update password</button>
      </form>
    </div>
  );
}
