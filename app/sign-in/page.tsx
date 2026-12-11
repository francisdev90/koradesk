import type { Metadata } from "next";
import AccountAccessForm from "../components/AccountAccessForm";

export const metadata: Metadata = { title: "Sign in | KoraDesk" };

export default function SignInPage() {
  return (
    <main className="min-h-screen bg-[#f5f7f4] px-5 py-10 dark:bg-[#0c110e] sm:grid sm:place-items-center sm:px-8">
      <AccountAccessForm mode="sign-in" />
    </main>
  );
}
