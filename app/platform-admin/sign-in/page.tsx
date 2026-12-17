import { redirect } from "next/navigation";

export const runtime = "edge";

export default async function PlatformAdminSignInPage() {
  redirect("/sign-in?next=%2Fdashboard");
}
