import { logout } from "@/app/actions/auth";
import Link from "next/link";
import { MapPin, Package, UserRound } from "lucide-react";

const links = [
  { href: "/account", label: "Overview", icon: UserRound },
  { href: "/account/profile", label: "Profile", icon: UserRound },
  { href: "/account/orders", label: "My Orders", icon: Package },
  { href: "/account/addresses", label: "Addresses", icon: MapPin },
];

export function AccountSidebar() {
  return (
    <aside className="border border-line bg-white p-4 lg:p-5">
      <nav className="grid grid-cols-2 gap-2 lg:flex lg:flex-col" aria-label="Account navigation">
        {links.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className="flex items-center gap-3 px-3 py-3 text-xs font-bold uppercase tracking-[0.08em] text-muted hover:bg-[#f7f5f0] hover:text-[#111111]">
            <Icon size={17} strokeWidth={1.6} />
            {label}
          </Link>
        ))}
        <form action={logout}>
          <button type="submit" className="mt-2 w-full px-3 py-3 text-left text-xs font-bold uppercase tracking-[0.08em] text-red-700 hover:bg-red-50">
            Sign out
          </button>
        </form>
      </nav>
    </aside>
  );
}
