import { PresentationDeck } from "@/components/PresentationDeck";

export const metadata = {
  title: "The Brief",
  description:
    "Stakeholder brief: what Know Your IT Hub covers — product vs service companies, profiles, feasibility, and roadmap.",
  robots: { index: false, follow: true },
};

export default function BriefPage() {
  return <PresentationDeck />;
}
