import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createAuth } from "@/lib/auth";
import { getCurrentOrganizationForUser } from "@/lib/organization-access";
import { getCloudflareEnv } from "@/lib/cloudflare-context";
import { getSiteForCurrentHost } from "../site/site-data";

export const runtime = "edge";

export default async function OrganizationAppEntry() {
  const site = await getSiteForCurrentHost();
  if (!site) redirect("/");
  const requestHeaders = await headers();
  const env = getCloudflareEnv();
  const session = await createAuth(env).api.getSession({ headers: requestHeaders });
  if (!session) redirect("/app/sign-in");
  const organization = await getCurrentOrganizationForUser(env.DB, session.user.id, requestHeaders);
  if (!organization) return <main className="grid min-h-screen place-items-center bg-[#f5f7f4] p-5" style={{ "--site-brand": site.site.theme_color } as React.CSSProperties}><section className="max-w-lg rounded-3xl bg-white p-8 text-center shadow-xl"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[var(--site-brand)] text-xl font-bold text-white">{site.site.title.slice(0,1)}</div><h1 className="mt-5 text-2xl font-semibold">You don&apos;t have access yet</h1><p className="mt-3 text-sm leading-6 text-black/55">This Invlyra account is not a member of {site.site.title}. Ask an organization administrator to invite you.</p><form action="/api/auth/sign-out" method="post" className="mt-6"><button className="rounded-xl border border-black/10 px-4 py-3 text-sm font-semibold">Sign out</button></form></section></main>;
  redirect(`/dashboard/${organization.sector}`);
}
