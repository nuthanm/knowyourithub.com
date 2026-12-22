/**
 * AdSense publisher ID, from NEXT_PUBLIC_ADSENSE_CLIENT (format: ca-pub- plus 16 digits).
 * The script, the verification meta tag and /ads.txt all read it from here, so the ID is
 * set in one place. Returns null for a missing or placeholder value.
 */
export function getAdSenseClient(): string | null {
  const value = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim() ?? "";
  if (!/^ca-pub-\d{16}$/.test(value) || /^ca-pub-0+$/.test(value)) return null;
  return value;
}
