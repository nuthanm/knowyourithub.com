import { AppShell } from "@/components/AppShell";
import { GuideList } from "@/features/guides/guide-pages";

export const metadata = {
  title: "Career guides: product, service and hybrid companies",
  description:
    "Plain-language guides on company types: how to check them, what changes in daily work, what to ask in interviews and how to move between them.",
};

export default function GuidesPage() {
  return (
    <AppShell active="guides">
      <div className="guide-page">
        <h1 className="page-title">Guides</h1>
        <p className="page-lead">
          What a company&apos;s type means for your work, and how to use it when you apply, interview or
          change jobs.
        </p>
        <GuideList />
      </div>
    </AppShell>
  );
}
