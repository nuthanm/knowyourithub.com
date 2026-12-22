import { AppShell } from "@/components/AppShell";
import { PrivacyContent } from "@/features/policy/policy-pages";
import { pageMetadata } from "@/lib/page-meta";

export const metadata = pageMetadata("privacy-policy");

export default function PrivacyPolicyPage() {
  return (
    <AppShell>
      <PrivacyContent />
    </AppShell>
  );
}
