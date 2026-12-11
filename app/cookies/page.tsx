import type { Metadata } from "next";
import LegalPage, { type LegalSection } from "../components/LegalPage";

export const metadata: Metadata = { title: "Cookie Notice | KoraDesk", description: "Draft notice about the browser storage and security technologies used by KoraDesk." };

const sections: LegalSection[] = [
  { heading: "1. What cookies and browser storage do", paragraphs: ["Cookies and similar browser storage help websites remember a sign-in and protect account sessions. They can also support security checks and basic service functions."] },
  { heading: "2. What KoraDesk uses", bullets: ["Essential authentication cookies keep a signed-in session working and help protect account access. They are needed for sign-in and dashboard features.", "Cloudflare Turnstile may be used on account forms to reduce automated signups and sign-in attempts. When enabled, its security check may use technical information from your browser.", "This preview does not use advertising cookies or third-party analytics. If optional analytics or marketing tools are added later, this notice will be updated and any required consent controls will be provided."] },
  { heading: "3. Managing browser storage", paragraphs: ["You can use your browser settings to block or delete cookies. If you block essential authentication storage, you may not be able to sign in or use the dashboard. Removing a session cookie may sign you out."] },
  { heading: "4. Changes and contact", paragraphs: ["We may update this notice if the technologies used by KoraDesk change. The operator's contact channel must be added before public launch. This draft must be reviewed before public launch."] },
];

export default function CookiesPage() {
  return <LegalPage title="Cookie Notice" description="The browser storage KoraDesk uses for sign-in, account security, and essential features." sections={sections} />;
}
