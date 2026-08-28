import { redirect } from "next/navigation";
import GuideDashboard from "@/components/GuideDashboard";
import { getCurrentGuide } from "@/lib/guideSession";

export default async function GuideDashboardPage() {
  const guide = await getCurrentGuide();
  if (!guide) redirect("/guide/login");

  return <GuideDashboard initialGuide={guide} />;
}
