# Wade Contractors website

The website of Wade Contractors. Staff edit the text and photos in Payload CMS at `/admin`.

- Next.js 16 on Cloudflare Workers (OpenNext). The base is `cloudflare-next-payload-template`.
- Payload 3: data in D1, photos in a private R2 bucket.
- 11 fixed pages, designed in code with Tailwind. Each page is a Payload global with its text, photos and SEO fields.
- An empty field shows the standard text from `src/lib/copy.ts` or the standard photos from `public/`.
- The contact form saves each message, then sends it through Resend. The dashboard reads its state.

**Cost.** The site needs the Workers Paid plan: about 8.70 NZD (was 5 USD) a month for each Cloudflare account. Resized images: 5,000 free a month, then about 0.87 NZD (was 0.50 USD) for each 1,000. Rate used: 1 USD = 1.74 NZD.

## Move the live site to this version

The old site is a static export on Cloudflare Pages. It stays live until step 6. Time: about 30 minutes.

1. Run `pnpm install`, then `pnpm exec wrangler login`.
2. Run `pnpm setup-site`. Enter `wade-contractors`, `Wade Contractors`, `germanminer12`, and no custom domain. It makes the databases, the buckets, the secrets, the admin user and the published Site settings.
3. Run `pnpm exec wrangler secret put RESEND_API_KEY --env production`. Use the Resend account of the dashboard.
4. In the old Pages project, turn off the automatic builds. A push to `master` cannot build there any more. Commit and push to `master`, then connect the Worker to the repo (see "Deploy").
5. Test `https://wade-contractors.germanminer12.workers.dev`: the pages, `/admin`, a video on an iPhone, and one message in the contact form.
6. Remove `www.wadecontractors.co.nz` from the Pages project. In `wrangler.jsonc`, in `env.production`, remove the comment marks from `"routes"` and set `PAYLOAD_SERVER_URL` to `https://www.wadecontractors.co.nz`. Push. The site is offline between the two steps, for some minutes.
7. In the dashboard, add the website `https://www.wadecontractors.co.nz` to the client. The "Contact form" tab and "Sign in to CMS" show after some minutes.

To go back, undo step 6 and add the domain to the Pages project again.

## Develop

```bash
pnpm dev            # http://localhost:3000 and http://localhost:3000/admin
pnpm check          # TypeScript, lint, tests, local database tables, build. Run it before each push.
pnpm preview        # The built Worker on the local Workers runtime, at http://localhost:3000
```

**Which database a command uses.** Without `CLOUDFLARE_ENV`, every command uses the local database and bucket in `.wrangler/state`. With `CLOUDFLARE_ENV=production`, the command uses the real Cloudflare resources. Only `pnpm run deploy` and `pnpm migrate:production` set it for you.

**Secrets.** Put local values in `.dev.vars`, never in a `.env` file. OpenNext copies `.env` values into the Worker bundle. On Cloudflare, use `pnpm exec wrangler secret put <NAME> --env production`.

**Fresh content in each build.** `pnpm build` first deletes `.next/cache/fetch-cache` (`scripts/clear-content-cache.mjs`). Next.js keeps CMS data there between builds, so without this step a build can show old content.

**Windows.** The build uses webpack (`next build --webpack`). The Turbopack build makes symbolic links that `opennextjs-cloudflare build` cannot copy on Windows.

## Content

| Admin menu | What it holds | Code |
| --- | --- | --- |
| Pages > 11 pages | The text, photos and SEO fields | `src/globals/pages.ts`, `src/lib/pages.ts`, `src/lib/copy.ts` |
| Settings > Site settings | Business name, tagline, phone, email, address, hours, social links, default share image | `src/globals/SiteSettings.ts` |
| Messages > Messages | Messages from the contact form. Nobody can change them | `src/collections/Messages.ts` |
| Media > Photos | JPEG, PNG or WebP, smaller than 10 MB | `src/collections/Media.ts` |
| Settings > Users | Admins (developer) and editors (staff) | `src/collections/Users.ts`, `src/access/index.ts` |

The page files in `src/app/(frontend)` design the sections with Tailwind. The CMS gives only the text. See "Page design".

The optional page sections (blocks) are Hero, Text, Photo and text, and Call to action (`src/blocks/index.ts`). No page uses them by default.

The contact form is a panel on each page ("Contact Us"). See "Contact form".

In a text field, an empty line starts a new paragraph, and `[text](/hire)` makes a link (`src/lib/text.ts`). Videos are not in the CMS: they are in `public/videos`, with a picture in `public/thumbnails`. After you add a video, run `node scripts/video-sizes.mjs`.

The site makes `/sitemap.xml` from `src/lib/pages.ts` and `/robots.txt`. Search engines do not see `/admin`, `/api` or `/preview`.

## Page design: fixed sections, not blocks

**Rule: design each page in code. Do not use blocks unless the client asks for them.**

- Build each section as JSX with Tailwind classes, in the page file or in `src/components/site/`.
- Give the CMS only the text and photos that staff must change. Add them as fields with the `fields` option of `pageGlobal()`. The fields show on the "Content" tab of the page.
- Use blocks (`src/blocks/index.ts`, the "Page sections" list) only when the client asks to add, remove or reorder sections. Then add `blocks: true` to the `pageGlobal()` options and render `page.layout` with `RenderBlocks`.

Example: an About page with a fixed hero.

```ts
// src/globals/pages.ts
export const AboutPage = pageGlobal("about-page", {
	fields: [
		{ name: "heading", type: "text", required: true },
		{ name: "intro", type: "textarea" },
	],
});
```

```tsx
// src/app/(frontend)/about/page.tsx
const page = await getPage("about-page");
return (
	<section className="px-6 py-24">
		<h1 className="text-5xl font-bold">{page.heading}</h1>
		<p className="mt-4 max-w-prose text-lg">{page.intro}</p>
	</section>
);
```

After a field change, run `pnpm generate:types` and `pnpm payload migrate:create <name>`.

## Add a page

Time: about 15 minutes. The example adds a Prices page.

1. In `src/lib/pages.ts`, add `{ slug: "prices-page", path: "/prices", label: "Prices" }`.
2. In `src/globals/pages.ts`, add `export const PricesPage = pageGlobal("prices-page", { fields: [...] });` with the text fields of the page. Add it to `pageGlobals`.
3. Make `src/app/(frontend)/prices/page.tsx`. Copy the `generateMetadata` line from `about/page.tsx` and change `"about-page"` to `"prices-page"`. Design the sections with Tailwind (see "Page design").
4. Run `pnpm generate:types`, then `pnpm payload migrate:create prices-page`.
5. Run `pnpm check`. Commit and push. The deploy applies the migration.

Add a link to the page in `src/components/site/Navbar.tsx` or on another page. The sitemap, Live Preview and the cache read the list in `src/lib/pages.ts`, so they include the new page.

## Change the database

The local database changes by itself when the config changes. A real database changes only through a migration.

1. Change a collection, a global or a block.
2. Run `pnpm generate:types`. If you added a custom admin component, also run `pnpm generate:importmap`.
3. Run `pnpm payload migrate:create <name>`. It writes files in `src/migrations` only.
4. Commit the migration. `pnpm run deploy` applies it before it uploads the Worker.

## Deploy

Cloudflare Workers Builds deploys each push to `master`. You do not deploy from your computer.

Set up Workers Builds one time for each site:

1. In the Cloudflare dashboard, open **Workers & Pages**. Open the Worker that `pnpm setup-site` made when it set the secrets.
   If the Worker is not there, click **Create > Import a repository** and use the same Worker name. Then run `pnpm setup-site` again to set the secrets.
2. Open **Settings > Build**. Connect the GitHub repo.
3. Set **Deploy command** to `pnpm run deploy`. Leave **Build command** empty.
4. Turn off **Builds for non-production branches**. Without staging, a branch build uses the production database, so a migration on a branch can change live data.
5. Push to `master`, or click **Retry build**.

`pnpm run deploy` runs three steps:

1. `pnpm migrate:production`: applies new migrations to the production D1 database.
2. `pnpm build:production`: builds the site. The build reads the production database, so the built pages show the live content.
3. `opennextjs-cloudflare deploy --env production`: uploads the Worker.

`.node-version` selects Node 24 for the build.

**Build token.** Steps 1 and 2 connect to D1 and R2 from the build. If the build log shows an authentication error at these steps, make an API token with these permissions: Workers Scripts Edit, D1 Edit, Workers R2 Storage Edit. Select it as the build token in **Settings > Build**.

## Go live on a custom domain

**Preview.** Search engines do not show a site on a `workers.dev` or `pascalburri.co.nz` address: `worker.ts` adds `X-Robots-Tag: noindex` there. "Show to client" in the developer's dashboard does the steps below for an address on `pascalburri.co.nz`. It finds the `"routes"` line and `PAYLOAD_SERVER_URL` in `wrangler.jsonc`, so keep each one on one line.

**Live.** "Go live" in the dashboard adds a route for the domain of the client and changes `PAYLOAD_SERVER_URL`. After that, `worker.ts` leads each other address, and http, to that address (`src/lib/preview-host.ts`).

The domain must be an active zone in the same Cloudflare account.

1. In `wrangler.jsonc`, in `env.production`, remove the comment marks from the `"routes"` line. Check the domain name.
2. In the same block, change `PAYLOAD_SERVER_URL` to `https://<your domain>`.
3. Commit and push.

Do step 2 together with step 1. Payload accepts a login cookie only from the address in `PAYLOAD_SERVER_URL`. If the address is wrong, staff cannot log in on the new domain.

## Email (contact form and password reset)

The site sends contact form messages and password reset emails through Resend. Without these two values, nothing is sent:

```bash
pnpm exec wrangler secret put RESEND_API_KEY --env production
```

Then add `"EMAIL_FROM_ADDRESS": "website@<your verified domain>"` to `vars` in `env.production`. Locally, put both values in `.dev.vars`. Without them, `pnpm dev` writes the email to the log.

## Contact form

**Rule: save the message first, then send the email.** A failed email then never loses a message.

1. `src/app/(frontend)/actions.ts` checks the form. A hidden field and a limit of 3 messages a minute stop spam.
2. `src/lib/forms/messages.ts` saves the message in D1, then sends it to the email address in Site settings.
3. The visitor sees "Message sent successfully!" when the message is saved or sent. If both fail, the visitor sees the phone number.
4. Staff see all messages in `/admin`, below **Messages**. Sent messages delete themselves after 90 days. Unsent messages stay.

**Dashboard.** The developer's dashboard reads the state of the messages at `POST /api/dashboard`, sends a failed message again, and sends one test a day.
The test goes to a Resend test address, never to the client. The template already has the key of the dashboard. If the key changes, copy the new one from Settings, "Client websites".
Put it in `DASHBOARD_PUBLIC_KEY` in `wrangler.jsonc`. It is a public key, not a secret. While it is empty, the address answers "Not found".

**Sign in to CMS.** The dashboard can also open `/admin` for the first admin user, without a password. It asks for a code with a signed request.
The code works once, for 60 seconds, and only at the address in `PAYLOAD_SERVER_URL`. The login with a password still works. To stop it, empty `DASHBOARD_PUBLIC_KEY` and deploy.

**CMS for the client.** The dashboard can turn the CMS off for the staff of the client, for example when they do not pay for it (`src/globals/CmsAccess.ts`).
Editors then still sign in and read **Messages**. They cannot see or change pages, photos and settings. Admins keep everything. It works at once, without a deploy, and nothing is deleted.
It is on until the dashboard turns it off. Give staff the role Editor: an Admin always has the full CMS.

- To change the fields of the form, edit `MessageForm.tsx` and `actions.ts`. Put each new value in the `text` of the message.
- Do not import Payload in `src/lib/forms` or in a server action. The reason is in `src/lib/forms/messages.ts`.
- The form does not take photos. The R2 bucket holds public photos, so uploads from visitors need their own private place.
- Say in the privacy page of the client that the website stores messages.

## Staging

Most sites do not need staging. To add it:

1. Run `pnpm add-staging`. It makes the Worker `<name>-staging` with its own database and buckets, adds `env.staging` to `wrangler.jsonc` and adds `deploy:staging` to `package.json`. It also makes the admin user from `.dev.vars` in the staging database.
2. Commit and push.
3. In Cloudflare, open the Worker `<name>-staging`. Connect the same repo. Set the production branch to `staging` and the deploy command to `pnpm run deploy:staging`.
4. Push to the `staging` branch to deploy it.

## Security

- `worker.ts` limits login and password reset requests for each IP address: 10 login tries and 3 reset emails a minute.
- Payload locks an account for 10 minutes after 5 wrong passwords.
- Editors cannot manage users or delete permanently. See the table in `src/access/index.ts`.
- `limits.cpu_ms` in `wrangler.jsonc` stops a runaway request after 2 seconds.
- All R2 buckets are private. Photos go out only through the Worker.

## Update the template

A site made from this template is a copy. Changes to the template do not go into old sites. Copy a fix into an old site by hand when it needs it.

To test the scripts without Cloudflare, use a throwaway clone: `pnpm setup-site --dry-run`. Cloudflare commands only print, but local files change.
