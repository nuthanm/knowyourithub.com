import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { CATALOG_CACHE_TAG } from "@/lib/catalog-db";
import { QUEUE_CACHE_TAG } from "@/lib/submissions";

/**
 * Clears the cached catalog and review queue so changes made by scripts show up at once.
 * POST with `Authorization: Bearer <ADMIN_API_KEY>`. `npm run companies:sync-db`
 * and `scripts/set-submission-status.mjs` call this.
 */
function isAuthorized(request: Request) {
  const configured = process.env.ADMIN_API_KEY?.trim();
  const provided =
    request.headers.get("authorization")?.match(/^Bearer\s+(.+)$/i)?.[1]?.trim() ??
    request.headers.get("x-admin-key")?.trim() ??
    "";
  if (!configured || !provided) return false;
  const a = Buffer.from(configured);
  const b = Buffer.from(provided);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  if (!isAuthorized(request)) {
    return Response.json({ ok: false, error: "Unauthorized." }, { status: 401 });
  }
  const tags = [CATALOG_CACHE_TAG, QUEUE_CACHE_TAG];
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  return Response.json({ ok: true, revalidated: tags, at: new Date().toISOString() });
}
