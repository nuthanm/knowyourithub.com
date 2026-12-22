import { Suspense } from "react";
import { AppShell } from "@/components/AppShell";
import { SubmitPageContent } from "@/components/SubmitPageContent";
import { pageMetadata } from "@/lib/page-meta";

export const metadata = {
  ...pageMetadata("submit"),
  robots: { index: false, follow: true },
};

export default function SubmitPage() {
  return (
    <AppShell active="submit">
      <Suspense fallback={<p className="page-lead">Loading form…</p>}>
        <SubmitPageContent />
      </Suspense>
    </AppShell>
  );
}
