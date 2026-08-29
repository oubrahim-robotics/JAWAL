import AdminAdminList from "@/components/AdminAdminList";
import { getCurrentAdmin } from "@/lib/adminSession";
import { prisma } from "@/lib/prisma";

export default async function AdminAdminsPage() {
  const requester = await getCurrentAdmin();

  if (requester?.role !== "SUPER_ADMIN") {
    return (
      <main className="p-5 md:p-8 xl:p-12">
        <p className="text-sm text-brick">You don't have access to this page.</p>
      </main>
    );
  }

  const admins = await prisma.admin.findMany({
    orderBy: { createdAt: "asc" },
    select: { id: true, email: true, displayName: true, role: true, createdAt: true },
  });

  return (
    <main className="p-5 md:p-8 xl:p-12">
      <div className="mx-auto max-w-[1280px]">
        <header className="mb-8 border-b border-border pb-7">
          <p className="eyebrow text-sm text-cobalt">Access</p>
          <h1 className="mt-1 font-display text-4xl lg:text-5xl">Admins</h1>
          <p className="mt-2 text-sm text-muted">
            Invite other admins and manage who has moderator vs. full super admin access.
          </p>
        </header>
        <AdminAdminList
          initialAdmins={admins.map((a) => ({ ...a, createdAt: a.createdAt.toISOString() }))}
          currentAdminId={requester.id}
        />
      </div>
    </main>
  );
}
