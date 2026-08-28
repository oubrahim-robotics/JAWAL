import { redirect } from "next/navigation";
import HostDashboard from "@/components/HostDashboard";
import { getCurrentHost } from "@/lib/hostSession";

export default async function HostDashboardPage() {
  const host = await getCurrentHost();
  if (!host) redirect("/host/login");

  return <HostDashboard host={host} />;
}
