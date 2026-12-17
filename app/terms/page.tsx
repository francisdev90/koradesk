import type { Metadata } from "next";
import LegalPage, { type LegalSection } from "../components/LegalPage";

export const metadata: Metadata = { title: "Terms of Service | Invlyra", description: "Terms for Invlyra accounts, organization workspaces, and related services." };

const sections: LegalSection[] = [
  { heading: "1. Using Invlyra", paragraphs: ["Invlyra provides digital workspaces and tools that help organizations manage invoices, records, and day-to-day operations. These terms apply when you visit our website, create an account, or use our services.", "By using Invlyra, you agree to these terms. If you use the service for an organization, you confirm that you are authorised to accept these terms on its behalf."] },
  { heading: "2. Accounts and security", paragraphs: ["Provide accurate account details, keep your sign-in credentials private, and tell us promptly if you suspect unauthorised access. You are responsible for activity through your account and for managing appropriate access for your team."] },
  { heading: "3. Plans and charges", paragraphs: ["Any applicable plan features, limits, billing period, and price will be shown before you confirm a purchase. Domain or other third-party service charges may be separate and will be presented before you request them. Cancellation and renewal terms shown at purchase apply to that order."] },
  { heading: "4. Your information", paragraphs: ["You retain ownership of the information and materials you submit. You allow Invlyra to use them only as needed to provide, secure, and support the features you choose. You are responsible for having the rights and authority to submit information, and for providing any notices required when you record information about other people."] },
  { heading: "5. Acceptable use", bullets: ["Use Invlyra lawfully and respect other people's rights.", "Do not attempt to access another account or organization's records without permission, disrupt the service, or bypass security controls.", "Do not submit information you are not authorised to use. Keep team permissions appropriate and remove access when it is no longer needed."] },
  { heading: "6. Invlyra materials", paragraphs: ["Invlyra and its software, design, and brand belong to their respective owners. We grant you a limited, non-exclusive right to use the service for your organization while your account is active. This does not transfer ownership of the platform or its materials to you."] },
  { heading: "7. Service availability and changes", paragraphs: ["We may improve or change features as the service develops. Access may occasionally be limited for maintenance, security, or operational reasons. We will make reasonable efforts to give notice of material changes when practical."] },
  { heading: "8. Ending or restricting access", paragraphs: ["You may stop using Invlyra at any time. We may restrict or suspend access to address security concerns, suspected misuse, unpaid charges, or legal requirements. Where practical, we will explain the reason and provide a way to contact us. Before closing an account, export the records you need."] },
  { heading: "9. Disclaimers", paragraphs: ["Invlyra is an online business tool. To the extent permitted by law, we do not promise uninterrupted access or that the service will meet every organization's specific requirements. Keep independent copies of important business records. Nothing in these terms removes a right that cannot legally be excluded."] },
  { heading: "10. Updates and contact", paragraphs: ["We may revise these terms as our services change. We will update the date on this page when a revision is made. For questions, contact the Invlyra team through our Contact page."] },
];

export default function TermsPage() {
  return <LegalPage title="Terms of Service" description="The terms for creating an account and using Invlyra organization tools." sections={sections} />;
}
