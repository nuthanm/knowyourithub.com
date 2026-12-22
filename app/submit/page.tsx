import { Suspense } from "react";
import { AppShell } from "@/components/AppShell";
import { SubmitPageContent } from "@/components/SubmitPageContent";

export const metadata = {
  title: "Submit add or edit",
  description: "Request a new company or suggest edits. No sign-in required.",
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
