import { PresentationDeck } from "@/components/PresentationDeck";
import { pageMetadata } from "@/lib/page-meta";

export const metadata = {
  ...pageMetadata("brief"),
  robots: { index: false, follow: true },
};

export default function BriefPage() {
  return <PresentationDeck />;
}
