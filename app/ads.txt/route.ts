import { getAdSenseClient } from "@/lib/adsense";

export const dynamic = "force-static";

/** Built from NEXT_PUBLIC_ADSENSE_CLIENT; 404 until a real publisher ID is set. */
export function GET() {
  const client = getAdSenseClient();
  if (!client) return new Response("Not found\n", { status: 404 });

  const publisherId = client.replace(/^ca-/, "");
  return new Response(`google.com, ${publisherId}, DIRECT, f08c47fec0942fa0\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
