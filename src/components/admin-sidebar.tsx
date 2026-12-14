import Link from "next/link";
import { logout } from "@/app/actions/auth";

const links = [
  ["Overview", "/admin"],
  ["Products", "/admin/products"],
  ["Categories", "/admin/categories"],
  ["Orders", "/admin/orders"],
  ["Customers", "/admin/customers"],
  ["Settings", "/admin/settings"],
];

export function AdminSidebar() {
  return (
    <aside className="border border-white/10 bg-[#111111] p-4 text-white">
      <p className="px-3 py-2 font-display text-xl tracking-[0.12em]">EMMEX ADMIN</p>
      <nav className="mt-3 grid grid-cols-2 gap-1 lg:flex lg:flex-col" aria-label="Admin navigation">
        {links.map(([label, href]) => (
          <Link key={href} href={href} className="px-3 py-3 text-xs font-bold uppercase tracking-[0.1em] text-zinc-400 hover:bg-white/5 hover:text-gold">
            {label}
          </Link>
        ))}
        <form action={logout} className="mt-3">
          <button type="submit" className="w-full px-3 py-3 text-left text-xs font-bold uppercase tracking-[0.1em] text-red-400">Sign out</button>
        </form>
      </nav>
    </aside>
  );
}
