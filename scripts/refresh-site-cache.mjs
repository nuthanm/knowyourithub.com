/**
 * The site caches database reads (review queue for an hour, lists for a day, profiles for a week) to keep database transfer low. Ask it to drop
 * that cache so script changes are visible straight away. Optional: skipped without ADMIN_API_KEY.
 */
export async function refreshSiteCache() {
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
  const key = process.env.ADMIN_API_KEY?.trim();
  if (!site || !key) {
    console.log("Skipping site cache refresh (NEXT_PUBLIC_SITE_URL or ADMIN_API_KEY not set). Changes can take up to a week to appear.");
    return;
  }
  try {
    const request = { method: "POST", headers: { authorization: `Bearer ${key}` }, redirect: "manual" };
    const url = new URL(`${site}/api/revalidate`);
    let response = await fetch(url, request);
    // fetch drops the Authorization header when a redirect changes host, so follow the
    // apex <-> www redirect by hand. The key is never sent to any other host.
    const location = response.headers.get("location");
    if (response.status >= 300 && response.status < 400 && location) {
      const target = new URL(location, url);
      const bareHost = (host) => host.replace(/^www\./, "");
      if (target.protocol === url.protocol && bareHost(target.host) === bareHost(url.host)) {
        response = await fetch(target, request);
      }
    }
    console.log(response.ok ? `Refreshed site cache at ${site}.` : `Site cache refresh returned ${response.status}; changes can take up to a week to appear.`);
  } catch (error) {
    console.log(`Could not reach ${site} to refresh its cache; changes can take up to a week to appear.`, error instanceof Error ? error.message : error);
  }
}
