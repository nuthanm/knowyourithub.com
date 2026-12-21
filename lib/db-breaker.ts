import "server-only";

/**
 * Tiny circuit breaker for optional database reads. After one failure, callers skip the
 * database for COOLDOWN_MS and use their fallback straight away, so an outage costs one
 * slow request instead of making every page wait on its own failed connection.
 */
const COOLDOWN_MS = 30_000;

let skipUntil = 0;

export function isDbCoolingDown() {
  return Date.now() < skipUntil;
}

export function markDbFailure() {
  skipUntil = Date.now() + COOLDOWN_MS;
}

/** Run an optional DB read; on failure (or during cooldown) log once and return the fallback. */
export async function withDbFallback<T>(label: string, read: () => Promise<T>, fallback: T) {
  if (isDbCoolingDown()) return { value: fallback, failed: true };
  try {
    return { value: await read(), failed: false };
  } catch (error) {
    markDbFailure();
    console.error(`[db] ${label} failed; using fallback for ${COOLDOWN_MS / 1000}s.`, error);
    return { value: fallback, failed: true };
  }
}
