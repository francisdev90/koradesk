import Link from "next/link";
import { headers } from "next/headers";
import { createAuth } from "@/lib/auth";
import { getCloudflareEnv } from "@/lib/cloudflare-context";
import { isSuperAdminEmail } from "@/lib/admin-access";

export const runtime = "edge";

export default async function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await createAuth(getCloudflareEnv()).api.getSession({ headers: await headers() });
  const isPlatformOwner = isSuperAdminEmail(session?.user.email);

  return <>
    {isPlatformOwner && <div className="flex min-h-10 items-center justify-end border-b border-emerald-900/10 bg-emerald-50 px-4 text-xs dark:border-emerald-200/10 dark:bg-emerald-200/[.05] sm:px-6">
      <Link href="/platform-admin/enter" className="font-semibold text-emerald-900 underline-offset-4 hover:underline dark:text-emerald-200">Open platform admin dashboard →</Link>
    </div>}
    {children}
  </>;
}
