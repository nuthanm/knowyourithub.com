# Know Your IT Hub

Know your company type before you apply.

[![CI](https://github.com/nuthanm/knowyourithub.com/actions/workflows/ci.yml/badge.svg)](https://github.com/nuthanm/knowyourithub.com/actions/workflows/ci.yml)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-336791?logo=postgresql&logoColor=white)](https://neon.com/)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

[![Know Your IT Hub home page: "Product, service or hybrid? Know before you apply." with a company search box](docs/images/hero.png)](https://knowyourithub.com)

**Live site: [knowyourithub.com](https://knowyourithub.com)**

## What it does

Job portals rarely say whether a company builds its own products, delivers services to clients, or does both. Know Your IT Hub answers that with short company profiles, each checked against the company's own pages.

Visitors can:

- Search and filter verified companies by type, city, industry, and IT or Non-IT.
- Read a profile: type, headquarters, founding year, offices, products, services, leadership and sources, where they could be verified.
- Ask for a new company or a correction, without signing in.
- Follow requests in a public review queue.
- Share any page and get a preview card made for that page.

| Page | What it is for |
| --- | --- |
| `/` | Search, and the most recently added companies |
| `/companies` | Directory with filters |
| `/companies/<slug>` | One company's profile |
| `/submit` | Request a new company or an edit |
| `/coming-soon` | Review queue |
| `/feedback`, `/contact` | Site feedback and contact forms |
| `/about`, `/privacy-policy`, `/terms-and-conditions` | About the site, and policies |

## Quick start

You need Node.js 20.9 or later. CI uses Node 24.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

The site runs without a database, but the catalog is empty and `/submit` cannot save requests. To see companies, set `DATABASE_URL` to a PostgreSQL database that has the tables in [db/](db/).

> [!WARNING]
> Use a separate database for development. The scripts write to whatever `DATABASE_URL` points to, and with SMTP configured, `companies:sync-db` emails real subscribers and requesters.

Before opening a pull request, run the same checks as CI:

```bash
npm run build
npm run lint
```

## Tech stack

- **App:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4
- **Data:** PostgreSQL (Neon), read through the Next.js data cache
- **Forms:** React Hook Form, Zod
- **Email:** Nodemailer over SMTP
- **Rate limiting:** Upstash Redis when configured, otherwise in memory
- **Hosting:** Vercel

## How it works

```mermaid
flowchart LR
  V["Visitor"] --> P["Pages and preview images"]
  P --> C["Next.js data cache"]
  C --> DB[("PostgreSQL")]
  V --> F["Submit, feedback and contact forms"]
  F --> S["Rate limit, validation, bot check, CAPTCHA"]
  S --> DB
  S --> M["Email over SMTP"]
  A["Maintainer"] --> Q["Review queue moderation"]
  Q --> DB
  A --> Y["npm run companies:sync-db"]
  Y --> DB
  Y --> M
  Y --> R["POST /api/revalidate"]
  R --> C
```

### Storage

PostgreSQL is the source of truth. Verified profiles are never read from JSON files.

| Table | Contents | Schema |
| --- | --- | --- |
| `company_profiles` | One row per company | [db/companies.sql](db/companies.sql) |
| `company_catalog_metadata` | Catalog year, updated date and disclaimer | [db/companies.sql](db/companies.sql) |
| `company_submissions` | Review queue | [db/submissions.sql](db/submissions.sql) |
| `catalog_subscribers` | People who asked for update emails | [db/subscribers.sql](db/subscribers.sql) |
| `site_feedback`, `site_contact` | Form messages | [db/feedback.sql](db/feedback.sql), [db/contact.sql](db/contact.sql) |

`data/companies.json` is only a temporary file for profiles being synced. It is emptied after each successful sync.

### Caching

Database reads are cached so that Neon can stay asleep between changes:

| Data | Kept for |
| --- | --- |
| Company profiles | 7 days |
| Company lists and sitemap | 1 day |
| Review queue | 1 day |

The sync and status scripts clear the cache through `POST /api/revalidate`. This needs `NEXT_PUBLIC_SITE_URL` and `ADMIN_API_KEY`; without them, a change can take up to a week to appear.

### Link previews

Every page has its own title, description and 1200x630 image for WhatsApp, LinkedIn, X and similar apps. Company images are drawn from the stored profile.

<img src="https://knowyourithub.com/og/companies/chevron.png" alt="Link preview card for Chevron, showing its type, tagline, headquarters, founding year and industry" width="600">

Page text and tags are in [lib/page-meta.ts](lib/page-meta.ts), and the image design is in [lib/preview-image.tsx](lib/preview-image.tsx).

### Form protection

Every public form goes through [lib/api/submit-handler.ts](lib/api/submit-handler.ts), which applies:

- a limit of 8 requests per 10 minutes for each IP address
- input cleaning and Zod validation
- a honeypot field and a timing check
- a signed math CAPTCHA
- rejection of suspicious input

If the database is down, a request is still emailed to the maintainer when SMTP is configured.

## From request to published profile

| Stage | What happens | Who is emailed |
| --- | --- | --- |
| **Awaiting review** | A visitor submits the form. The request is checked for duplicates and added to the queue. | The requester and the maintainer |
| **In progress** | The maintainer starts researching official sources. | Moderation link or API: the requester. Sync script: the requester and all subscribers. |
| **Verified** | The profile is synced as `verified` and appears on the site. The request leaves the queue. | The requester and all subscribers |
| **Rejected** | The request is closed. | The requester |

People who opt in on the submit form also get a welcome email. Each broadcast goes to at most the 300 newest subscribers.

<details>
<summary>Example emails</summary>

**Request received**

![Email confirming that a company request was received](Mail%20Images/User%20submit%20a%20new%20company%20request%20-%20Acknowledge%20mail%20to%20user.png)

**Company verified**

![Email telling a subscriber that a company is now verified](Mail%20Images/Subscriber%20Receive%20when%20company%20is%20verified%20.png)

</details>

### Moderating a request

The maintainer's email has a moderation link that works for that one request for 7 days. The same can be done through the API:

```bash
curl -X POST http://localhost:3000/api/submissions/queue/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ADMIN_API_KEY>" \
  -d '{ "id": "<submission-id>", "status": "in_progress" }'
```

The API accepts `awaiting_review`, `in_progress` and `rejected`. It does not accept `verified`, because publishing needs a complete profile and is done by the sync.

### Publishing a company

1. Check whether the company or request already exists:

   ```bash
   npm run companies:find-request -- "Company Name"
   ```

2. Research it using official sources only. The rules are in [CONTRIBUTING.md](CONTRIBUTING.md).
3. Add the profile to `companies` in `data/companies.json`. [data/companies.example.json](data/companies.example.json) shows the format. Set `verificationStatus` to `in_progress` or `verified`.
4. Sync it:

   ```bash
   npm run companies:sync-db
   ```

The sync saves the profile, empties `data/companies.json` and clears the site cache. If a queued request matches the company, it also updates that request and sends the emails. No redeploy is needed.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build, including type checks |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run companies:find-request -- "Name"` | Look up a company or request in the database |
| `npm run companies:sync-db` | Publish profiles from `data/companies.json`. **Writes to the database and sends emails.** |
| `node scripts/tag-non-it.mjs <list.json>` | Show which listed companies would get the Non-IT tag. **`--apply` backs up, then writes to the database.** |
| `node scripts/set-submission-status.mjs <id> <status>` | Change a request's status without sending email |
| `npm run public:sanitize-data` | Reset `data/companies.json` to the sample. **Deletes `data/drafts`, `data/enrichments` and the private JSON files.** |
| `npm run mail:test -- you@example.com` | Send a test email |

## Configuration

Copy [.env.example](.env.example) to `.env.local` for development. On Vercel, set these as environment variables.

| Variable | Needed for |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Absolute links, sitemap and preview images. Required in production. |
| `DATABASE_URL` | Catalog, queue and subscribers. Required in production. |
| `CAPTCHA_SECRET` | Signing CAPTCHA challenges. Required in production. |
| `ADMIN_API_KEY` | Moderation API, cache clearing, and signing moderation links. Required in production. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Sending email |
| `MAIL_FROM`, `MAIL_TO` | Sender address, and the maintainer's inbox |
| `NEXT_PUBLIC_CATALOG_URL` | Links in emails, if different from the site URL |
| `NEXT_PUBLIC_SUBMIT_API_URL`, `API_CORS_ORIGINS` | Only when the API runs on another origin |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Rate limits shared between server instances |
| `NEXT_PUBLIC_ADSENSE_CLIENT` | Google AdSense and `/ads.txt` |

Never commit real values.

## Project structure

```text
app/          Pages, API routes, preview image routes and styles
components/   Shared UI: header, forms, search, review queue
features/     Page content for home, companies, about and policies
lib/          Data access, email, security, metadata and validation
db/           SQL table definitions
scripts/      Maintenance scripts (scripts/archived is no longer used)
data/         Temporary profile drafts and a sample profile
public/       Static files
docs/images/  Images used in this README
```

## Contributing

Corrections are welcome through the [submit form](https://knowyourithub.com/submit). For code or data changes, read [CONTRIBUTING.md](CONTRIBUTING.md) first. It covers data sources, the review workflow, API security and accessibility.

## Disclaimer

Know Your IT Hub is a community directory. It is not affiliated with the companies it lists. Details can change, so check a company's official site before making a career decision. Company names and trademarks belong to their owners.

## License

[MIT](LICENSE) © 2026 Nuthan Murarysetty
