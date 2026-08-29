import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/adminSession";
import AdminSidebar from "@/components/AdminSidebar";

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  return (
    <div className="flex min-h-[calc(100svh-72px)] flex-1">
      <AdminSidebar admin={admin} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
