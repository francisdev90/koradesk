import type { Metadata } from "next";
import AccountAccessForm from "../components/AccountAccessForm";
import { getCloudflareEnv } from "@/lib/cloudflare-context";
import { getInvitationSignupDetails } from "@/lib/organization-invites";

export const metadata: Metadata = { title: "Create an account | Invlyra" };
export const runtime = "edge";

export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ next?: string; invite?: string }> }) {
  const env = getCloudflareEnv();
  const query = await searchParams;
  const invitation = query.invite ? await getInvitationSignupDetails(env.DB, query.invite) : null;
  return (
    <main className="min-h-screen bg-[#f5f7f4] px-5 py-10 dark:bg-[#0c110e] sm:grid sm:place-items-center sm:px-8">
      <AccountAccessForm mode="sign-up" turnstileSiteKey={env.TURNSTILE_SITE_KEY} nextPath={query.next} joinOrganization={invitation ? { name: invitation.name, sector: invitation.sector as import("@/lib/sectors").Sector } : undefined} />
    </main>
  );
}
