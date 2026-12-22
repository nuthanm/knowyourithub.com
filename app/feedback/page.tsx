import { AppShell } from "@/components/AppShell";
import { FeedbackForm } from "@/components/FeedbackForm";
import { FormPageHeader, FormPanel } from "@/components/FormLayout";
import { pageMetadata } from "@/lib/page-meta";

export const metadata = {
  ...pageMetadata("feedback"),
  robots: { index: false, follow: true },
};

export default function FeedbackPage() {
  return (
    <AppShell active="feedback">
      <div className="page-narrow">
        <FormPageHeader
          eyebrow="Your opinion matters"
          title="Site feedback"
          lead={
            <>
              Did Know Your IT Hub help you understand whether a company is{" "}
              <strong>product-based or service-based</strong> before applying? We read every
              response.
            </>
          }
        />
        <FormPanel>
          <FeedbackForm />
        </FormPanel>
      </div>
    </AppShell>
  );
}
