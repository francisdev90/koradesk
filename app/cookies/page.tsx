import type { Metadata } from "next";
import LegalPage, { type LegalSection } from "../components/LegalPage";
import AnalyticsPreference from "../components/AnalyticsPreference";

export const metadata: Metadata = { title: "Cookie Notice | Invlyra", description: "How Invlyra uses browser storage for sign-in, security, and basic site analytics." };

const sections: LegalSection[] = [
  { heading: "1. Cookies and browser storage", paragraphs: ["Cookies and similar browser storage allow a website to remember a sign-in session and support essential security and service functions."] },
  { heading: "2. What Invlyra uses", bullets: ["Essential authentication cookies keep a signed-in session working and help protect account access.", "A random value in browser local storage helps estimate public-page visits, PWA installations, and offline sessions. A daily hash is used to count approximate unique browsers; the original value is not retained in analytics tables. Organization dashboard pages are excluded from page-view counts. You can disable these analytics below.", "Invlyra does not use advertising cookies or third-party analytics."] },
  { heading: "3. Managing browser storage", paragraphs: ["You can block or remove browser storage through your browser settings. Blocking essential storage may prevent sign-in or dashboard features from working. Removing a session cookie may sign you out. Clearing local storage resets the anonymous analytics identifier and may affect visit counts."] },
  { heading: "4. Changes and contact", paragraphs: ["We may update this notice if our use of browser storage changes. For questions, contact the Invlyra team through our Contact page."] },
];

export default function CookiesPage() {
  return <><LegalPage title="Cookie Notice" description="The browser storage Invlyra uses for sign-in, account security, and basic site analytics." sections={sections} /><AnalyticsPreference /></>;
}
