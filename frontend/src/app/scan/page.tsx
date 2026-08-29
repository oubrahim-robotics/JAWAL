import { Suspense } from "react";
import { redirect } from "next/navigation";
import ScanApp from "@/components/ScanApp";
import { getCurrentUser } from "@/lib/session";

export default async function ScanPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    const params = await searchParams;
    const landmark = params.landmark;
    const next = landmark ? `/scan?landmark=${encodeURIComponent(String(landmark))}` : "/scan";
    redirect(`/login?next=${encodeURIComponent(next)}`);
  }

  return (
    <Suspense>
      <ScanApp />
    </Suspense>
  );
}
