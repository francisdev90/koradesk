import { notFound } from "next/navigation";
import { getEstateDashboardData } from "../dashboard-data";
import EstateDashboard, { type EstateDashboardView } from "../EstateDashboard";

export const runtime = "edge";

const views = new Set<EstateDashboardView>(["units", "visitors", "maintenance", "charges", "expenses"]);

export default async function EstateSectionPage({ params }: { params: Promise<{ view: string }> }) {
  const { view } = await params;
  if (!views.has(view as EstateDashboardView)) notFound();
  const data = await getEstateDashboardData();
  return <EstateDashboard {...data} view={view as EstateDashboardView} />;
}
