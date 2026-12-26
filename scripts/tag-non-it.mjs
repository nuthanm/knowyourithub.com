/**
 * Adds the "Non-IT" tag to the companies listed in a JSON file: { "nonIt": ["slug", ...] }.
 *
 *   node scripts/tag-non-it.mjs data/backups/non-it-companies.json          shows what would change
 *   node scripts/tag-non-it.mjs data/backups/non-it-companies.json --apply  backs up, then writes
 *
 * Only `tags` changes, and no email is sent.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import postgres from "postgres";
import { loadScriptEnv } from "./load-env.mjs";
import { refreshSiteCache } from "./refresh-site-cache.mjs";

const TAG = "Non-IT";
const file = process.argv.slice(2).find((arg) => !arg.startsWith("--"));
const apply = process.argv.includes("--apply");
if (!file) {
  console.error("Usage: node scripts/tag-non-it.mjs <list.json> [--apply]");
  process.exit(1);
}

await loadScriptEnv();
const dbUrl = process.env.DATABASE_URL?.trim();
if (!dbUrl || dbUrl.includes("replace") || dbUrl.includes("user:password")) {
  console.error("DATABASE_URL is missing or placeholder. Nothing changed.");
  process.exit(1);
}

const slugs = JSON.parse(await readFile(resolve(file), "utf8")).nonIt;
const sql = postgres(dbUrl, { max: 1, prepare: false, connect_timeout: 30 });

try {
  const rows = await sql`
    SELECT slug, payload->'tags' AS tags FROM company_profiles WHERE slug = ANY(${slugs}) ORDER BY slug
  `;
  const found = new Set(rows.map((row) => row.slug));
  const missing = slugs.filter((slug) => !found.has(slug));
  const pending = rows.filter((row) => !(row.tags ?? []).includes(TAG));
  console.log(`${slugs.length} listed, ${missing.length} not in the database, ${pending.length} to tag.`);
  if (missing.length > 0) console.log(`Not found: ${missing.join(", ")}`);

  if (!apply) {
    console.log("Dry run: nothing changed. Add --apply to write.");
  } else if (pending.length > 0) {
    const targets = pending.map((row) => row.slug);
    const updated = await sql.begin(async (tx) => {
      const before = await tx`
        SELECT * FROM company_profiles WHERE slug = ANY(${targets}) ORDER BY slug FOR UPDATE
      `;
      const folder = resolve("data", "backups");
      await mkdir(folder, { recursive: true });
      const backup = resolve(folder, `before-non-it-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
      await writeFile(backup, JSON.stringify(before, null, 2), "utf8");
      console.log(`Backed up ${before.length} profiles to ${backup}`);
      return tx`
        UPDATE company_profiles
        SET payload = jsonb_set(payload, '{tags}', COALESCE(payload->'tags', '[]'::jsonb) || ${tx.json([TAG])}),
            updated_at = NOW()
        WHERE slug = ANY(${targets})
        RETURNING slug
      `;
    });
    console.log(`Tagged ${updated.length} profiles.`);
    await refreshSiteCache();
  }
} finally {
  await sql.end({ timeout: 5 });
}
