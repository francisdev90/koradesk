import type { Metadata } from "next";
import PlatformAdminPwa from "./PlatformAdminPwa";

export const metadata: Metadata = {
  title: "Invlyra Admin",
  applicationName: "Invlyra Admin",
  manifest: "/platform-admin/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Invlyra Admin", statusBarStyle: "black-translucent" },
};

export default function PlatformAdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <><PlatformAdminPwa />{children}</>;
}
