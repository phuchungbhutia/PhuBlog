# PhuBlog

**A personal blog on code, tools and everyday habits — built with Astro + Fuwari, with a Folio Lite-style homepage.**

PhuBlog is a static blog powered by [Astro](https://astro.build) with the
[Fuwari](https://github.com/saicaca/fuwari) blog engine (archive, search, table of
contents, RSS) and a homepage restyled after the
[Folio Lite](https://github.com/kastratidev/folio-lite) portfolio (calm single-page
hero/about/selected-posts/contact flow, warm paper palette, Bricolage Grotesk + IBM Plex
type). Posts are Markdown files in
`src/content/posts/` with YAML front matter; the site is built with `pnpm` and deployed
to GitHub Pages by GitHub Actions on every push to `main`.

[![Deploy](https://github.com/phuchungbhutia/PhuBlog/actions/workflows/deploy.yml/badge.svg)](https://github.com/phuchungbhutia/PhuBlog/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node](https://img.shields.io/badge/Node-%3E%3D20-green)](https://nodejs.org/)
[![pnpm](https://img.shields.io/badge/pnpm-%3E%3D9-blue)](https://pnpm.io/)

> Live site: <https://phuchungbhutia.github.io/PhuBlog/> (GitHub Pages, built by Actions).
> Repository: <https://github.com/phuchungbhutia/PhuBlog>

## Table of Contents
- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project File Structure](#project-file-structure)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Deployment Workflow](#deployment-workflow)
- [Scripts Reference](#scripts-reference)
- [Git Commit Commands](#git-commit-commands)
- [Tutorials & Use Cases](#tutorials--use-cases)
- [Resources](#resources)
- [GitHub Stats](#github-stats)
- [Contributing](#contributing)
- [License](#license)
- [Contact & Support](#contact--support)
- [Acknowledgments](#acknowledgments)

## Overview
PhuBlog originally ran as a dependency-free static site (Markdown + a Node script that
generated `blogs.json`). It now uses the Fuwari Astro template directly: content lives in
Astro content collections (`src/content/posts/`, `src/content/spec/about.md`), presentation
and site settings live in `src/config.ts`, and `astro.config.mjs` sets the GitHub Pages
coordinates (`site: https://phuchungbhutia.github.io/`, `base: /PhuBlog/`). The deploy
workflow (`.github/workflows/deploy.yml`) installs with pnpm, runs `pnpm build`
(Astro build + Pagefind search index), and publishes `dist/` via the Pages Actions API.
The previous `blogs/` + generator workflow was removed in the migration; the old site
remains in git history (`ddb0eaf` and earlier).

## Features
- **Fuwari engine, Folio Lite homepage** — the home page (no sidebar, no banner image) opens with a folio-style hero, about section with topic pills, a "Selected posts" work grid (year, mono tag pills, Read-post buttons), and a contact section; inner post/archive pages keep Fuwari's sidebar and TOC.
- **Markdown posts with YAML front matter** — `title`, `published`, `description`, `tags`, `category`, `draft` in `src/content/posts/*.md` (schema in `src/content/config.ts`).
- **Full-text search** — Pagefind index generated at build (`pnpm build` runs `pagefind --site dist`).
- **Light/dark modes** with a theme-color picker (hue in `src/config.ts`), RSS feed (`/rss.xml`), and sitemap.
- **Expressive Code** code blocks, GitHub-flavored Markdown, admonitions and repository cards in posts.
- **225 posts** — the 4 original PhuBlog posts plus 221 posts imported from [`phuchungbhutia.github.io`](https://github.com/phuchungbhutia/phuchungbhutia.github.io) (`content/posts/`), converted programmatically (`date:` → `published:`, first category kept; see `troubleshoot.md` §9.4).

## Tech Stack
| Layer | Technology |
|---|---|
| Framework | Astro 5 (`astro.config.mjs`, `src/`) |
| UI | Tailwind CSS 3, Svelte islands, Swup page transitions, Bricolage Grotesk + IBM Plex Sans/Mono (Google Fonts) |
| Content | Astro content collections, Markdown + Expressive Code |
| Search | Pagefind (build-time index in `dist/`) |
| Hosting/CI | GitHub Pages via GitHub Actions (`.github/workflows/deploy.yml`), pnpm 9 |

## Project File Structure
```text
.github/
  workflows/
    deploy.yml                   # Build + deploy to GitHub Pages (Actions)
astro.config.mjs                 # site + base (/PhuBlog/) and integrations
package.json                     # scripts and dependencies (pnpm)
pnpm-lock.yaml                   # lockfile — regenerate with pnpm install
postcss.config.mjs
tailwind.config.cjs
tsconfig.json
public/                          # static assets copied as-is
scripts/
  new-post.js                    # pnpm new-post <filename> helper
src/
  config.ts                      # site title, profile, nav, theme hue (banner disabled)
  content/
    config.ts                    # post/spec collection schemas
    posts/                       # blog posts (YAML front matter + Markdown)
    spec/about.md                # About page content
  components/ layouts/ pages/
  styles/                        # theme CSS (main.css, markdown.css, ...)
LICENSE                          # MIT (Fuwari notice preserved + PhuBlog content)
README.md
troubleshoot.md
```
`dist/`, `node_modules/` and `.astro/` are git-ignored build outputs.

## Prerequisites
- **Node.js >= 20** and **pnpm >= 9** (`npm install -g pnpm@9.14.4` if pnpm is missing; corepack is not bundled with Node 26).
- Git, for committing and pushing.
- A GitHub Pages site configured to build with **GitHub Actions** (repo Settings → Pages → Source: GitHub Actions) — the deploy workflow needs that source to publish.

## Quick Start
```console
git clone https://github.com/phuchungbhutia/PhuBlog.git
cd PhuBlog
pnpm install --frozen-lockfile
pnpm dev
# open the printed localhost URL (Astro prints the /PhuBlog/ base path)
```

## Deployment Workflow
1. Write or edit a post in `src/content/posts/` (or run `pnpm new-post <filename>`).
2. Preview locally with `pnpm dev`; run `pnpm build` to confirm the production build + Pagefind index succeed (this is the same command CI runs).
3. Commit and push to `main`. The **Deploy to GitHub Pages** workflow installs dependencies, builds, uploads `dist/`, and deploys.
4. Check the Actions tab, then open <https://phuchungbhutia.github.io/PhuBlog/>.

## Scripts Reference
| Script | What it does |
|---|---|
| `pnpm dev` / `pnpm start` | Start the Astro dev server. |
| `pnpm build` | Production build to `dist/` plus Pagefind search index (`astro build && pagefind --site dist`). |
| `pnpm preview` | Serve the production build locally (respects the `/PhuBlog/` base). |
| `pnpm astro check` | Type/content check (note: 2 pre-existing upstream errors — see `troubleshoot.md`). |
| `pnpm new-post <filename>` | Scaffold a new post in `src/content/posts/`. |
| `pnpm format` / `pnpm lint` | Biome format/check over `src/`. |

## Git Commit Commands
```console
git status
git add -A
git commit -m "feat: describe the change"
git log --oneline -10
git push origin main
```
Convention: [Conventional Commits](https://www.conventionalcommits.org/) — `feat:`, `fix:`, `docs:`, `chore:` prefixes with an imperative subject.

## Tutorials & Use Cases
1. **Publish a post** — add `src/content/posts/my-post.md` with YAML front matter (`title`, `published`, `description`, `tags`, `category`), run `pnpm build`, push to `main`, and watch the deploy workflow publish it.
2. **Change the site identity** — edit `src/config.ts` (title, subtitle, banner image, avatar, profile links, nav links, theme hue), then rebuild.
3. **Replace the avatar** — drop a new image in `src/assets/images/` and point `profile.avatar` in `src/config.ts` at it (the shipped demo avatar is a template placeholder). The image banner stays disabled for the folio-style text hero; set `banner.enable: true` in `src/config.ts` to bring it back.

## Resources
- [Fuwari template](https://github.com/saicaca/fuwari) and its [live demo](https://fuwari.vercel.app)
- [Folio Lite template](https://github.com/kastratidev/folio-lite) and its [live demo](https://kastratidev.github.io/folio-lite/) (homepage style reference)
- [Astro deployment docs](https://docs.astro.build/en/guides/deploy/)
- [GitHub Pages Actions docs](https://docs.github.com/en/actions/deployment/deploying-to-github-pages)
- Project [troubleshooting log](troubleshoot.md) — migration traps (base path, `@apply` flake, upstream check errors, folio-restyle gotchas).

## GitHub Stats
[![Stars](https://img.shields.io/github/stars/phuchungbhutia/PhuBlog?style=social)](https://github.com/phuchungbhutia/PhuBlog/stargazers)
[![Forks](https://img.shields.io/github/forks/phuchungbhutia/PhuBlog?style=social)](https://github.com/phuchungbhutia/PhuBlog/network/members)
[![Issues](https://img.shields.io/github/issues/phuchungbhutia/PhuBlog)](https://github.com/phuchungbhutia/PhuBlog/issues)
Live charts: [commit activity](https://github.com/phuchungbhutia/PhuBlog/graphs/commit-activity) · [contributors](https://github.com/phuchungbhutia/PhuBlog/graphs/contributors) · [pulse](https://github.com/phuchungbhutia/PhuBlog/pulse)

## Contributing
1. Fork the repository and create a topic branch (`git checkout -b feat/your-change`).
2. Match the style of the surrounding code; keep changes small and focused.
3. Quality gate: `pnpm build` must pass locally (it is what deploys run). `pnpm astro check` currently reports 2 pre-existing upstream errors — do not add new ones.
4. Generated files: never hand-edit `dist/` or `pnpm-lock.yaml`; regenerate the lockfile with `pnpm install`.
5. Issues: check [troubleshoot.md](troubleshoot.md) first; include the exact error, OS/Node/pnpm versions, and what you ran.

## License
MIT — see [LICENSE](LICENSE), which preserves the upstream Fuwari MIT notice (© saicaca) for the theme and covers PhuBlog's site content and configuration.

## Contact & Support
- Maintainer: [@phuchungbhutia](https://github.com/phuchungbhutia)
- Email: <contact@phublog.com>
- Bugs and feature requests: [Issues](https://github.com/phuchungbhutia/PhuBlog/issues)

## Acknowledgments
- [Fuwari](https://github.com/saicaca/fuwari) by saicaca — the Astro blog template this site is built on (MIT, see [LICENSE](LICENSE)).
- [Folio Lite](https://github.com/kastratidev/folio-lite) — homepage layout/palette inspiration; the homepage markup in this repo is original Astro code.
- [Astro](https://astro.build), [Tailwind CSS](https://tailwindcss.com), [Pagefind](https://pagefind.app), and the other open-source projects in `package.json`.
- The pre-migration static site (git history) — its four posts and content carried over unchanged.
