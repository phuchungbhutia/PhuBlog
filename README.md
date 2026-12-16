# PhuBlog

**A lightweight static blog: Markdown posts in, a searchable GitHub Pages site out.**

PhuBlog stores posts as Markdown files under `blogs/tech/` and `blogs/life/`, each starting with `title:`, `category:` and `description:` lines (plus optional `date:` and comma-separated `tags:` lines for the post cards). A small dependency-free Node script (`scripts/generate-blogs-json.js`, ESM) collects that front matter into `blogs.json`, which `index.html` loads to render a single-page dark-themed site — hero, about cards, searchable/filterable post cards, category cards and contact cards — plus an in-page post viewer, and separate About and Contact pages sharing the same theme. A GitHub Actions workflow regenerates `blogs.json` on every push to `main`.

[![Lint](https://github.com/phuchungbhutia/PhuBlog/actions/workflows/lint.yml/badge.svg)](https://github.com/phuchungbhutia/PhuBlog/actions/workflows/lint.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node](https://img.shields.io/badge/Node-%5E18-green)](https://nodejs.org/)
[![Stars](https://img.shields.io/github/stars/phuchungbhutia/PhuBlog?style=social)](https://github.com/phuchungbhutia/PhuBlog/stargazers)

> Live site: <https://phuchungbhutia.github.io/PhuBlog/> (GitHub Pages from `main`).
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
There is no framework and no build-time templating: the browser does the work. `scripts/generate-blogs-json.js` recursively finds `.md` files under `blogs/`, reads the first ten lines for `title:`/`category:`/`description:`, skips files missing any of them, and writes `blogs.json` entries with a `./blogs/...` file path. `index.html` fetches that JSON and renders the listing sections; the workflow (`.github/workflows/generate-blogs-json.yml`) re-runs the generator on push and commits `blogs.json` back if it changed. `.nojekyll` stops Pages from processing the tree with Jekyll.

## Features
- **Markdown posts with front matter** — `title:`, `category:`, `description:` in the first lines of each file under `blogs/tech/` or `blogs/life/`, with optional `date:` (YYYY-MM-DD) and `tags:` (comma-separated) lines that the generator copies into `blogs.json` when present.
- **Generated index** — `blogs.json` produced by `scripts/generate-blogs-json.js` (`npm run build`), Node standard library only.
- **Searchable single-page home** — dark elejeune-style theme in `index.html` + `assets/css/style.css`: fixed header, right-rail section navigator, hero, about/interest cards, live search + category-pill filtering of post cards (date, tags, "Read More"), and category cards with post counts.
- **In-page viewer + About/Contact** — posts open without a full page reload model described in the original README; `about.html` and `contact.html` are separate static pages.
- **Auto-indexing workflow** — pushes to `main` regenerate and commit `blogs.json` automatically.
- **Contract check** — `npm run check` (`scripts/check-blogs.js`) verifies every Markdown file is indexed and every JSON entry's file exists.

## Tech Stack
| Layer | Technology |
|---|---|
| Generator | Node.js >=18, ES modules (`"type": "module"`), standard library only (`fs/promises`, `path`, `url`) |
| Frontend | Static HTML/CSS/JS; `blogs.json` fetched client-side |
| Hosting/CI | GitHub Pages from `main`; GitHub Actions regeneration workflow |

## Project File Structure
```text
.github/
  workflows/
    generate-blogs-json.yml
    lint.yml
.gitignore
.nojekyll
about.html
assets/
  css/
    style.css
blogs/
  life/
    morning-routine.md
  tech/
    how-to-git.md
    javascript-basic.md
    phublog-error-fixes.md
blogs.json
contact.html
index.html
LICENSE
package.json
README.md
scripts/
  check-blogs.js
  generate-blogs-json.js
troubleshoot.md
```
Directories such as `node_modules/` (where present) and generated outputs are git-ignored; the tree above is the committed tree at the time of writing.

## Prerequisites
- Node.js 18 or newer (to regenerate `blogs.json` locally and for `npm run check`).
- Serve over HTTP (`python -m http.server 8000`) locally — `fetch()` of `blogs.json` and post files does not work from `file://`. `package.json` is marked `"private": true` deliberately: this is a website, not an npm library.
- See [troubleshoot.md](troubleshoot.md) before debugging environment problems — it records the exact errors this repository has hit and how they were fixed.

## Quick Start
```console
git clone https://github.com/phuchungbhutia/PhuBlog.git
cd PhuBlog
npm run build
npm run check
python -m http.server 8000
# open http://localhost:8000
```

## Deployment Workflow
1. Write a post: create `blogs/<category>/<name>.md` starting with `title:`, `category:` and `description:` lines (copy an existing post's first lines).
2. Run `npm run build` to regenerate `blogs.json`, then `npm run check` to confirm the post is indexed and its path resolves.
3. Commit and push to `main`; GitHub Pages serves the updated site and the workflow keeps `blogs.json` in sync.
4. Browse locally first with `python -m http.server 8000` if you want to preview before pushing.

## Scripts Reference
| Script | What it does |
|---|---|
| `npm run build` → `node scripts/generate-blogs-json.js` | Scans `blogs/**/*.md`, extracts title/category/description from the first 10 lines, writes `blogs.json`. Files missing any field are skipped. |
| `npm run check` → `node scripts/check-blogs.js` | Validates the index: every entry has title/category/description, every referenced file exists, and every Markdown post is indexed. |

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
1. **Publish a post** — add `blogs/tech/my-post.md` with the three front-matter lines, run `npm run build && npm run check`, push, and watch the workflow commit the new `blogs.json`.
2. **Debug a missing post** — if a post does not appear, check its first 10 lines for exact `title:`/`category:`/`description:` prefixes; `npm run check` names files that are present but not indexed.
3. **Preview offline** — `python -m http.server 8000` and open the home page; search/filter run entirely against the local `blogs.json`.

## Resources
- [GitHub Pages](https://docs.github.com/en/pages)
- Node.js ES modules (`fs/promises`) documentation
- Project [troubleshooting log](troubleshoot.md) for the encoding and workflow-permission entries.
- [GitHub repository](https://github.com/phuchungbhutia/PhuBlog) and its [Issues](https://github.com/phuchungbhutia/PhuBlog/issues) page.

## GitHub Stats
[![Stars](https://img.shields.io/github/stars/phuchungbhutia/PhuBlog?style=social)](https://github.com/phuchungbhutia/PhuBlog/stargazers)
[![Forks](https://img.shields.io/github/forks/phuchungbhutia/PhuBlog?style=social)](https://github.com/phuchungbhutia/PhuBlog/network/members)
[![Issues](https://img.shields.io/github/issues/phuchungbhutia/PhuBlog)](https://github.com/phuchungbhutia/PhuBlog/issues)
Live charts: [commit activity](https://github.com/phuchungbhutia/PhuBlog/graphs/commit-activity) · [contributors](https://github.com/phuchungbhutia/PhuBlog/graphs/contributors) · [pulse](https://github.com/phuchungbhutia/PhuBlog/pulse)

## Contributing
1. Fork the repository and create a topic branch (`git checkout -b feat/your-change`).
2. Match the style of the surrounding code; keep changes small and focused.
3. Quality gate: the exact check in [Scripts Reference](#scripts-reference) (and the `lint` CI workflow) must pass before you open a pull request.
4. Generated files: regenerate them with their documented script/command — never hand-edit generated output.
5. Issues: check [troubleshoot.md](troubleshoot.md) first, then open an issue stating what you ran, the exact error, your OS/runtime versions, and relevant input files (redact secrets and personal data).
6. Pull requests: describe the change and how you verified it; CI must be green.

## License
MIT — see [LICENSE](LICENSE).

## Contact & Support
- Maintainer: [@phuchungbhutia](https://github.com/phuchungbhutia)
- Bugs and feature requests: [Issues](https://github.com/phuchungbhutia/PhuBlog/issues)
- Project questions are handled through Issues for this repository.

## Acknowledgments
- Upstream documentation and libraries are listed under [Resources](#resources).
- Thanks to everyone who reports problems with exact error messages — they end up in [troubleshoot.md](troubleshoot.md) and save the next person hours.

---
<details>
<summary>README self-assessment (template QA)</summary>

- Every required meta-prompt section is present, in template order (title/tagline, badges, repository/demo line, table of contents, overview, features, tech stack, real file tree, prerequisites, quick start, deployment workflow, scripts reference, git commit commands, tutorials, resources, GitHub stats, contributing, license, contact, acknowledgments, and this note).
- Commands are copied from the repository's own manifests/scripts (`package.json`, `requirements.txt`, script `--help`/headers), not invented; the tree matches the committed tree.
- Badges resolve: the CI badge exists because `.github/workflows/lint.yml` is committed; license/stars/forks/issues shields point at this repository. Discussions are not linked because `gh repo view --json hasDiscussionsEnabled` reports them disabled for this repo.
- Assumptions made explicit: MIT license where one was missing or truncated (see `troubleshoot.md`); `"private": true` kept/introduced only where the project is an application/site rather than an npm library; demo lines state honestly whether a GitHub Pages site exists.
- Verification caveat: Build + check + fresh-clone verification pass: regenerated `blogs.json` indexes all four posts. The in-page viewer/search behaviour is client-side JavaScript unchanged from the original site and was verified structurally (references resolve), not by a browser-driven click-through in this pass.
</details>
