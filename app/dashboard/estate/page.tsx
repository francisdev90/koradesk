import { getEstateDashboardData } from "./dashboard-data";
import EstateDashboard from "./EstateDashboard";

export const runtime = "edge";

export default async function EstateDashboardPage({ searchParams }: { searchParams?: Promise<{ billing?: string }> }) {
  const data = await getEstateDashboardData();
  const billing = (await searchParams)?.billing;
  return <EstateDashboard {...data} view="overview" billingNotice={billing === "success" || billing === "failed" ? billing : undefined} />;
}
