import { AccountSidebar } from "@/components/account-sidebar";
import { redirect } from "next/navigation";
import { getProfile, isSupabaseConfigured } from "@/lib/auth";

export const instant = false;

export default async function AccountLayout({ children }: LayoutProps<"/account">) {
  if (!isSupabaseConfigured()) redirect("/login?error=Supabase+is+not+configured");
  const profile = await getProfile();
  if (!profile) redirect("/login?next=/account");
  return (
    <main className="flex-1 bg-[#f7f5f0] py-10 sm:py-14">
      <div className="container-shell">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold">My account</p>
          <h1 className="mt-2 font-display text-4xl">Welcome, {profile.full_name || "Customer"}</h1>
        </div>
        <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
          <AccountSidebar />
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </main>
  );
}
