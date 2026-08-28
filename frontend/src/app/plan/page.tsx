import { redirect } from "next/navigation";
import TripPlannerApp from "@/components/TripPlannerApp";
import { getCurrentUser } from "@/lib/session";

export default async function PlanPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/plan");

  return <TripPlannerApp />;
}
