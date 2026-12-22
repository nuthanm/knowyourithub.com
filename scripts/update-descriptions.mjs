/**
 * Update only the `description` of existing company profiles, in one SQL statement.
 *
 *   npm run companies:update-descriptions -- --check    validate the file, no database access
 *   npm run companies:update-descriptions               apply it
 *   npm run companies:update-descriptions -- --file data/backups/<file>.json    undo with a backup
 *
 * Input: JSON array of { slug, description }. Unlike companies:sync-db it leaves every other
 * field alone, never touches submissions and sends no email. The previous text is saved to
 * data/backups/ before the change is committed.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import postgres from "postgres";
import { loadScriptEnv } from "./load-env.mjs";
import { refreshSiteCache } from "./refresh-site-cache.mjs";

const args = process.argv.slice(2);
const fileFlag = args.indexOf("--file");
const inputPath = resolve(fileFlag >= 0 ? args[fileFlag + 1] : "data/drafts/company-descriptions.json");

const input = JSON.parse(await readFile(inputPath, "utf8"));
if (!Array.isArray(input) || input.length === 0) throw new Error(`${inputPath} must be a non-empty JSON array.`);

const slugs = new Set();
const rows = input.map(({ slug, description }) => {
  if (typeof slug !== "string" || !slug || slugs.has(slug)) throw new Error(`Missing or duplicate slug: ${slug}`);
  if (typeof description !== "string" || !description.trim()) throw new Error(`Empty description: ${slug}`);
  slugs.add(slug);
  return { slug, description: description.trim() };
});
console.log(`${rows.length} descriptions are valid in ${inputPath}`);
if (args.includes("--check")) process.exit(0);

await loadScriptEnv();
const dbUrl = process.env.DATABASE_URL?.trim();
if (!dbUrl || dbUrl.includes("replace") || dbUrl.includes("user:password")) {
  console.error("DATABASE_URL is not set. Add it to .env.local first.");
  process.exit(1);
}

const sql = postgres(dbUrl, { max: 1, prepare: false, connect_timeout: 20 });
try {
  const updated = await sql.begin(async (tx) => {
    const changed = await tx`
      WITH input AS (
        SELECT * FROM jsonb_to_recordset(${tx.json(rows)}::jsonb) AS x(slug TEXT, description TEXT)
      ), previous AS (
        SELECT p.slug, p.payload->>'description' AS description
        FROM company_profiles p JOIN input USING (slug)
      )
      UPDATE company_profiles p
      SET payload = jsonb_set(p.payload, '{description}', to_jsonb(input.description)),
          updated_at = NOW()
      FROM input JOIN previous USING (slug)
      WHERE p.slug = input.slug
        AND previous.description IS DISTINCT FROM input.description
      RETURNING p.slug, previous.description AS description
    `;
    if (changed.length > 0) {
      await mkdir(resolve("data/backups"), { recursive: true });
      const backup = resolve(`data/backups/descriptions-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
      const old = changed.map(({ slug, description }) => ({ slug, description: description ?? "" }));
      await writeFile(backup, JSON.stringify(old, null, 2) + "\n", "utf8");
      console.log(`Saved the previous text to ${backup}`);
    }
    return changed.length;
  });
  console.log(`Updated ${updated} profiles; ${rows.length - updated} were unchanged or not in the database.`);
  if (updated > 0) await refreshSiteCache();
} finally {
  await sql.end({ timeout: 5 });
}
