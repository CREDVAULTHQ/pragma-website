# Pragma IDE — marketing site

Single-file site (`index.html` + `assets/`). No build step.

Serve locally:

```bash
cd ~/Projects/pragma-site
python3 -m http.server 8091
# open http://localhost:8091/
```

## Design sources (studied, not copied)

- **town.com (Town / Townies)** — warm paper `#f9f9f8` ground, large roman serif
  display, small sans body, pill nav bar, squircle cards/buttons, hand-drawn
  storybook illustrations bleeding in from the edges, compliance microcopy
  under the hero CTAs, numbered routine/step sections, dark “trust” section,
  model-neutral strip.
- **cursor.com** — download-first hero, IDE-as-product tour, three-beat
  feature story (turn ideas into code / works autonomously / in every tool),
  changelog/social-proof rhythm. (No customer quotes or logos were invented;
  the model-neutral strip names only agents/models Pragma actually works with.)
- **credvault.net** — “Build trusted data, AI, and software in one platform,”
  Pragma IDE in the nav, the `pragma "…"` terminal pattern, navy/dark product
  shots, “Trusted by engineers” voice.
- **Pragma brand (from `~/Projects/pragma/apps/web`)** — paper `#f6f5f1`,
  ink `#1c1b19`, muted `#6b6860`, line `#e4e1d8`, deep-green accent `#1f5e4b`
  (bright `#5fb592` on dark), warn `#9a3b1b`.

## Positioning (verified sources)

- `~/Projects/pragma/README.md` — “The trust layer for coding agents”:
  policy before every tool call, secrets out of transcripts/logs,
  hash-chained tamper-evident audit, small org models on your own box,
  hooks fail closed, `pragma init` quick start, live dashboard link.
- `~/Projects/CredVault-DB/pragma-ide/README.md` — “Pragma IDE by CredVault,”
  CredVault’s agentic development environment; docs at docs.credvault.net.
  License scope there is intentionally not overstated (see footer note).

## Wired-in real assets & links (added 2026-12-11)

- Official Pragma marks from `~/Downloads/` (`pragma-mark-light/dark.svg`,
  lockups) copied to `assets/brand/` — mark in nav, download section, footer.
- CredVault assets pulled from credvault.net: OS icons
  (`assets/brand/{macos,windows,linux}.svg`, currentColor), Coder logo,
  CredVault wordmark (`assets/brand/credvault-wordmark.png`, optimized).
- Real copy from **credvault.net/pragma**: “What’s inside” features
  (AI agent, terminal-first, LSP 30+, Pragma Drive, code review, managed
  secrets, voice, computer use), pricing tiers (Free $0 / Pro / Team / Build /
  Enterprise) with `ide-auth` plan links, and real downloads
  `credvault.net/download?os=macos|windows|linux`.

## Artwork (updated 2026-12-11)

Live art is **real public-domain watercolor** (user rejected the hand-built
SVG guardians): hero corners use Magdalena Rosina Funck’s sunflower plate
and Annie Pressland’s anemone-cottage painting (both PD-justified via
Wikimedia Commons license check), trust card uses Pressland’s cottage-path
painting. Files: `assets/gen/stock-{sunflower,cottage,cottage-path}.jpg`,
feathered with a radial CSS mask. Footer credits the artists.

**Pragmalities** (user-named, Townie-style cast): six Palmer Cox brownie
figures cropped from St. Nicholas Magazine plates (1870s, Internet Archive
Book Images — “No restrictions” license verified) at
`assets/gen/pramalites/{bram,wick,ink,cap,pip,nix,medallion}.jpg`, each
mapped to a policy job (gatekeeper, sentry, scribe, permission keeper,
runner, secret sweeper) in the #pramalities section.

Generators tried, none usable for this brief: built-in generator and
Grok Imagine via OpenCode provider (both “Invalid credential”), Gemini
nano-banana ×2 keys (HTTP 429 quota), Pollinations turbo (402 intermittent;
watermark + gibberish/off-palette results), Pollinations flux (first 503,
then a grey vignette doll despite cream-background prompt — rejected on
view), Cloudflare Workers AI via MCP (`ai_run` blocks image models;
`ai_runModel` rejects every image body shape in its union validator —
schemas verified via `ai_getModelSchema`, MCP auth itself works), HF
Spaces FLUX.1-schnell (queue join works with `fn_index:0`; first poll
timed out at 270s, one longer retry launched in background — swap in
`assets/gen/hero-guardian-hf.png` only if it lands and matches the cream
storybook brief on view). The CredVault API key is for the data API
(`/api/v1/data/<collection>`), not image generation.
- Town.com’s own illustration files were studied for DNA but **not** copied
  into this site (they are Town’s brand assets); the guardians here are
  original drawings in that storybook language.
- The IDE panel is an interactive demo (three sample tool calls), labelled
  as such in the caption — not a product screenshot.
