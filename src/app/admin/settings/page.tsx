import type { Metadata } from "next";

export const metadata: Metadata = { title: "Admin Settings" };

export default function AdminSettingsPage() {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold">Configuration</p>
      <h1 className="mt-2 font-display text-4xl">Settings</h1>
      <div className="mt-7 border border-line bg-white p-6">
        <h2 className="font-display text-2xl">Environment configuration</h2>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">
          Store-wide delivery fees and external notification providers require environment and database configuration.
          Supabase URL, authentication keys, Paystack keys, and the site URL are managed through the deployment environment.
        </p>
        <div className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
          <div className="border border-line p-4"><p className="text-[10px] font-bold uppercase text-muted">Database</p><p className="mt-2">Supabase / PostgreSQL</p></div>
          <div className="border border-line p-4"><p className="text-[10px] font-bold uppercase text-muted">Payments</p><p className="mt-2">Paystack</p></div>
        </div>
      </div>
    </div>
  );
}
