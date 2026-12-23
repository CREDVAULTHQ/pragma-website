# Get Pragma

Standalone Next.js App Router marketing site for Pragma. This project is separate from the existing Pragma application in `frontend/`.

## Routes

- `/` product homepage
- `/features` product capabilities
- `/teams` team overview
- `/startups` startup overview
- `/pricing` localized live pricing from CredVault’s public pricing API
- `/about` Pragma purpose
- `/company` CredVault relationship
- `/blog` and `/blog/[slug]` Pragma Notes
- `/careers` links to the maintained CredVault careers page
- `/download` links to the maintained desktop release page

## Configuration

Copy `.env.example` to `.env.local` and set `PRAGMA_BACKEND_API_URL` to the live account and release API before deploying. The public Pragma site and account pages use `https://getpragma.net`; account records and billing still come from the configured backend service.

## Local development

Use Node.js 20.9 or newer, install dependencies with the package manager of choice, then run `npm run dev`. The site has not yet been installed, previewed, or deployed.

## Docs authoring

Docs live in `content/docs/*.md` and are registered in `lib/pragma-docs.ts` (`entries`). The renderer is a small custom markdown converter, so only this subset renders correctly:

- headings `#`, `##`, `###` (no h4+)
- paragraphs, `---` rules
- unordered and ordered lists (no nesting, no task lists)
- tables with header separator rows
- fenced code blocks
- raw HTML lines (used for the hero illustration block)
- inline: `**bold**`, `*italic*`, `` `code` ``, `[links](...)`, `![images](...)`

Avoid blockquotes, nested lists, task lists, strikethrough and headings deeper than h3 - they will render wrong. Legacy links of the form `/docs/features/pragma-<name>` are rewritten via the `aliases` map in `lib/pragma-docs.ts`; add an alias there when renaming a page.
