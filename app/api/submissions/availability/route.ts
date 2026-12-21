import { corsPreflightResponse, jsonResponse } from "@/lib/api/cors";
import { getCompanyAvailability } from "@/lib/submissions";

export async function OPTIONS(request: Request) {
  return corsPreflightResponse(request);
}

export async function GET(request: Request) {
  const companyName = new URL(request.url).searchParams.get("companyName")?.trim() ?? "";
  if (companyName.length < 2 || companyName.length > 120) {
    return jsonResponse({ ok: false, error: "Enter a company name between 2 and 120 characters." }, request, { status: 400 });
  }

  let availability: Awaited<ReturnType<typeof getCompanyAvailability>>;
  try {
    availability = await getCompanyAvailability(companyName);
  } catch (error) {
    // Database down: let the visitor send it anyway; the request is emailed and checked by hand.
    console.error("[availability] Lookup failed; allowing an unchecked request.", error);
    return jsonResponse(
      { ok: true, available: true, unchecked: true },
      request,
      { headers: { "Cache-Control": "no-store" } },
    );
  }
  if (availability.reason === "unavailable") {
    return jsonResponse({ ok: false, error: "Company availability is temporarily unavailable." }, request, { status: 503 });
  }
  return jsonResponse({ ok: true, ...availability }, request, { headers: { "Cache-Control": "no-store" } });
}