import { redirect } from "next/navigation";
import Link from "next/link";
import { headers } from "next/headers";
import { createAuth } from "@/lib/auth";
import { getCurrentOrganizationForUser, getOrganizationsForUser } from "@/lib/organization-access";
import { getCloudflareEnv } from "@/lib/cloudflare-context";
import { isSuperAdminEmail } from "@/lib/admin-access";
import { sectorLabels, sectors } from "@/lib/sectors";
import OrganizationSwitcher from "../../components/OrganizationSwitcher";

export default async function SectorDashboardPage({ params }: { params: Promise<{ sector: string }> }) {
  const { sector } = await params;
  if (!(sectors as readonly string[]).includes(sector)) redirect("/dashboard");
  if (sector === "estate") redirect("/dashboard/estate");
  const env = getCloudflareEnv();
  const requestHeaders = await headers();
  const session = await createAuth(env).api.getSession({ headers: requestHeaders });
  if (!session) redirect("/sign-in");
  if (isSuperAdminEmail(session.user.email)) {
    const [organizations, currentOrganization] = await Promise.all([
      getOrganizationsForUser(env.DB, session.user.id, requestHeaders),
      getCurrentOrganizationForUser(env.DB, session.user.id, requestHeaders),
    ]);
    if (currentOrganization?.sector === sector) return <main className="min-h-screen bg-[#f5f7f4] px-4 py-8 text-[#18241b] dark:bg-[#0b100d] dark:text-white"><div className="mx-auto max-w-3xl"><header className="flex flex-wrap items-center justify-end gap-3"><Link href="/platform-admin/enter" className="text-xs font-semibold text-emerald-800 dark:text-emerald-200">Platform admin</Link><OrganizationSwitcher organizations={organizations} currentOrganizationId={currentOrganization.id} /></header><section className="mt-6 rounded-3xl bg-[#102218] p-7 text-white sm:p-10"><p className="text-xs font-semibold uppercase tracking-[.16em] text-emerald-200">Administrator workspace · Growth</p><h1 className="mt-3 text-3xl font-light">{sectorLabels[sector as keyof typeof sectorLabels]} workspace</h1><p className="mt-3 max-w-xl text-sm leading-6 text-white/65">This sector workspace is available for review. Its sector-specific tools are still in progress.</p><div className="mt-6 flex flex-wrap gap-3"><Link href="/dashboard/website" className="inline-flex min-h-11 items-center rounded-xl bg-white px-4 text-sm font-semibold text-[#173c27]">Website & domains</Link><Link href="/dashboard/admin-workspaces" className="inline-flex min-h-11 items-center rounded-xl border border-white/20 px-4 text-sm font-semibold text-white">Manage workspaces</Link></div></section></div></main>;
    redirect("/dashboard/admin-workspaces");
  }
  redirect(`/sectors/${sector}`);
}
