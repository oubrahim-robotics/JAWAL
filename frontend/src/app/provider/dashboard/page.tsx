import { redirect } from "next/navigation";
import ProviderDashboard from "@/components/ProviderDashboard";
import { getCurrentProvider } from "@/lib/providerSession";

export default async function ProviderDashboardPage() {
  const provider = await getCurrentProvider();
  if (!provider) redirect("/provider/login");

  return <ProviderDashboard provider={provider} />;
}
