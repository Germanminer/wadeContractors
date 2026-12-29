<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Site rules

- **Pages are designed in code.** Build sections as JSX with Tailwind classes. The CMS holds only the text and photos that staff change: add them as fields with the `fields` option of `pageGlobal()` (`src/globals/pageGlobal.ts`).
- **Do not use Payload blocks** (`src/blocks/`, the `layout` field, `RenderBlocks`) unless the user asks for them for a page.
- Read `README.md` ("Page design" and "Add a page") before you add or change a page.
- After a change to Payload fields, run `pnpm generate:types` and `pnpm payload migrate:create <name>`. Run `pnpm check` before a commit.
- Contact form: save the message first, then send the email. Use `receiveMessage()` in `src/lib/forms/messages.ts`. Never import Payload in a server action.
- `src/lib/forms/sign-in.ts` opens `/admin` for the dashboard. Keep the codes short-lived and single-use, and never log one.
- Content access uses `canEdit` (`editors`, `globalAccess`, `contentAccess`), and a new collection or global also needs `hidden: hiddenFromReaders`. Use `loggedIn` only for messages: the dashboard can turn off the CMS for the client.
- Never put secrets in `.env` files: OpenNext bundles them. Local secrets go in `.dev.vars`.
