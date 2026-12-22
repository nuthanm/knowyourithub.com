import { PAGES, isPageKey } from "@/lib/page-meta";
import { renderPageImage } from "@/lib/preview-image";

/** Preview images for the fixed pages, drawn once at build time: /og/submit.png */
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(PAGES).map((key) => ({ page: `${key}.png` }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ page: string }> }) {
  const key = (await params).page.replace(/\.png$/, "");
  if (!isPageKey(key)) return new Response("Not found", { status: 404 });
  return renderPageImage(key);
}
