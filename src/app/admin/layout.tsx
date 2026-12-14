import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin-sidebar";
import { getProfile, isSupabaseConfigured } from "@/lib/auth";

export const instant = false;

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  if (!isSupabaseConfigured()) redirect("/admin-login?error=Supabase+is+not+configured");
  const profile = await getProfile();
  if (!profile) redirect("/admin-login");
  if (profile.role !== "admin") redirect("/account");
  return (
    <main className="flex-1 bg-[#f7f5f0] py-8 sm:py-10">
      <div className="container-shell grid gap-6 lg:grid-cols-[210px_1fr]">
        <AdminSidebar />
        <div className="min-w-0">{children}</div>
      </div>
    </main>
  );
}
