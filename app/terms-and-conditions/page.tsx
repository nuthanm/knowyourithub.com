import { AppShell } from "@/components/AppShell";
import { TermsContent } from "@/features/policy/policy-pages";
import { pageMetadata } from "@/lib/page-meta";

export const metadata = pageMetadata("terms-and-conditions");

export default function TermsPage() {
  return (
    <AppShell>
      <TermsContent />
    </AppShell>
  );
}
