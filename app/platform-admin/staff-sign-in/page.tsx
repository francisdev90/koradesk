import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createAuth } from "@/lib/auth";
import { getPlatformRole } from "@/lib/platform-admin";
import { getCloudflareEnv } from "@/lib/cloudflare-context";
import AccountAccessForm from "../../components/AccountAccessForm";

export const runtime = "edge";

export default async function PlatformStaffSignInPage() {
  const env = getCloudflareEnv();
  const requestHeaders = await headers();
  const session = await createAuth(env).api.getSession({ headers: requestHeaders });
  if (session && await getPlatformRole(env.DB, session.user.email)) redirect("/platform-admin");
  return <main className="min-h-screen bg-[#f5f7f4] px-5 py-10 dark:bg-[#0c110e] sm:grid sm:place-items-center sm:px-8">
    <div className="w-full max-w-md"><div className="mb-6 rounded-2xl border border-emerald-900/10 bg-emerald-50 p-4 text-xs leading-5 text-emerald-950 dark:border-emerald-200/10 dark:bg-emerald-200/[.06] dark:text-emerald-100">Platform staff sign in with your regular Invlyra email and password. Your platform role controls what you can see and manage.</div><AccountAccessForm mode="sign-in" nextPath="/platform-admin" /></div>
  </main>;
}
