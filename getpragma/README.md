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

Copy `.env.example` to `.env.local` when deploying to a different host. The default API and application URLs point to `https://credvault.net`.

## Local development

Use Node.js 20.9 or newer, install dependencies with the package manager of choice, then run `npm run dev`. The site has not yet been installed, previewed, or deployed.
