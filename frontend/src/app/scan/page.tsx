import { redirect } from "next/navigation";
import ScanApp from "@/components/ScanApp";
import { getCurrentUser } from "@/lib/session";

export default async function ScanPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/scan");

  return <ScanApp />;
}
