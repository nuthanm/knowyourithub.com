import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { CATALOG_CACHE_TAG } from "@/lib/catalog-db";

/**
 * Clears the cached catalog so a sync shows up at once instead of within the hour.
 * POST with `Authorization: Bearer <ADMIN_API_KEY>`. `npm run companies:sync-db` calls this.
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
  revalidateTag(CATALOG_CACHE_TAG, { expire: 0 });
  return Response.json({ ok: true, revalidated: CATALOG_CACHE_TAG, at: new Date().toISOString() });
}
