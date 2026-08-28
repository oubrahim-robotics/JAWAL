import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdminSession } from "@/lib/adminSession";
import AdminLogoutButton from "@/components/AdminLogoutButton";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/guides", label: "Guides" },
  { href: "/admin/stays", label: "Stays" },
];

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const isAdmin = await isAdminSession();
  if (!isAdmin) redirect("/admin/login");

  return (
    <div className="flex-1 flex">
      <aside className="w-48 shrink-0 border-r border-border-strong bg-surface flex flex-col">
        <div className="px-5 py-4 border-b border-border-strong">
          <p className="font-display text-lg">Admin</p>
        </div>
        <nav className="flex flex-col gap-1 p-3 flex-1">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="px-3 py-2 text-sm text-muted hover:text-foreground hover:bg-surface-raised transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t border-border-strong">
          <AdminLogoutButton />
        </div>
      </aside>
      <div className="flex-1 zellige-pattern">{children}</div>
    </div>
  );
}
