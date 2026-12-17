# Troubleshooting — PhuBlog

Every problem hit while building/running PhuBlog, with cause and the fix that shipped (or, where marked OPEN, the known blocker that remains). Read this before debugging — most traps are environment-specific and repeat.

## 1. 3. Build & typecheck
### 3.1 README was UTF-16LE and rendered as garbled spaced text on GitHub
- **Problem:** `README.md` opened with a BOM and NUL-interleaved characters (`��# PhuBlog ...`), unreadable in the browser and in most tooling.
- **Cause:** Saved from an editor defaulting to UTF-16 (`Unicode`) encoding.
- **Fix:** README rewritten as UTF-8 in this pass. Keep editors/tools configured for UTF-8 for Markdown; this repo's files are now plain UTF-8.

### 3.2 Regeneration workflow used actions v3 / Node 18 with no token write permission
- **Problem:** `.github/workflows/generate-blogs-json.yml` used `actions/checkout@v3`/`setup-node@v3` (Node 18) and tried to commit `blogs.json` back via `git push`; with today's read-only default `GITHUB_TOKEN` permissions that push is rejected (403) on many repos.
- **Cause:** Template from when v3/Node 18 were current and tokens defaulted to permissive.
- **Fix:** Workflow bumped to v4 actions with Node 20 and `permissions: contents: write` added. The separate `lint.yml` runs build + check without pushing.

## 2. 6. QA & finishing
### 6.1 Posts missing the front-matter trio silently vanish from the index
- **Problem:** `extractMetadata()` reads only the first 10 lines and returns `null` unless `title:`, `category:` and `description:` are all present; such posts are skipped with no error, so a post can exist in `blogs/` yet never appear on the site.
- **Cause:** Skip-on-incomplete design with no report.
- **Fix:** Generator behaviour kept (it is a reasonable contract), but `scripts/check-blogs.js` now fails when a Markdown file is not indexed, naming the file — run `npm run check` before pushing.

## 3. 7. Publishing & repo
### 7.1 No LICENSE, and `package.json` had no description/license/repository
- **Problem:** The repo carried no license file at all (GitHub: 'No license'), and `package.json` contained only `name`, `scripts.build` and `type` — no version/description/metadata for tools or readers.
- **Cause:** Manifest kept minimal during site scaffolding.
- **Fix:** Added the standard MIT `LICENSE` (`Copyright (c) 2026 phuchungbhutia`) and completed `package.json` metadata (description, license, repository, author, engines, version) while keeping `"private": true` — deliberate, since this is a website, not a publishable npm package.

### 7.2 Wrong active `gh` account on a multi-account machine
- **Problem:** `gh auth status` showed the owner account `phuchungbhutia` with `Active account: false` (another account was active), so pushes could have gone to the wrong identity or failed with 403.
- **Cause:** This machine has more than one logged-in GitHub account; `gh` only uses the active one.
- **Fix:** `gh auth switch --user phuchungbhutia`, then confirm with `gh auth status` (owner = Active: true) and `gh api user --jq .login` before any push.

## 4. 9. Fuwari (Astro) migration
### 9.1 Full-stack swap: static HTML + blogs.json generator → Astro/Fuwari
- **Problem:** PhuBlog ran on a hand-rolled static pipeline (`blogs/**.md` → `scripts/generate-blogs-json.js` → hand-written `index.html` viewing). The Fuwari theme is an Astro app, so the whole stack had to be replaced, not just restyled.
- **Cause:** Fuwari expects Astro content collections (`src/content/posts/` with YAML front matter: `title`, `published`, `description`, `tags`, `category`, `draft`), pnpm builds, and a GitHub Pages **Actions** source. None of that maps 1:1 onto the old custom `title:/category:/description:/date:/tags:` first-lines format.
- **Fix:** Copied the Fuwari template (MIT, LICENSE preserved with the original notice plus a PhuBlog notice), configured `site`/`base: /PhuBlog/` in `astro.config.mjs` and title/profile/nav/banner in `src/config.ts`, converted all 4 posts programmatically from git history (`date:` → `published:`, stripped the duplicated `# Title` heading), deleted the old site files (`index.html`, `about.html`, `contact.html`, `blogs/`, `blogs.json`, `assets/`, generator/check scripts), and replaced the workflows with a single Pages deploy workflow. pnpm had to be installed globally (`npm install -g pnpm@9.14.4`) because Node 26 no longer bundles corepack.
- **Verification:** `pnpm install --frozen-lockfile` + `pnpm build` pass; home, a post page (code blocks/TOC), and `/about/` verified in the browser via `pnpm preview` under the `/PhuBlog/` base.

### 9.2 Flaky build: `@apply link` in markdown.css intermittently fails
- **Problem:** `pnpm build` sometimes failed with `The 'link' class does not exist` pointing at `src/styles/markdown.css`, and sometimes succeeded with no changes in between (reproduced on the pristine template too).
- **Cause:** `markdown.css` used the custom `link` component class (defined in `main.css` under `@layer components`, itself built on another custom class). Whether Tailwind resolves it depends on CSS processing order, so the build was a coin flip — unacceptable for CI deploys.
- **Fix:** Expanded that one `@apply` in `markdown.css` to the plain utilities behind `link`/`expand-animation`, so the file no longer depends on cross-file custom-class resolution. Verified with consecutive successful builds.

### 9.3 `pnpm astro check` fails on the untouched template (2 pre-existing errors)
- **Problem:** `astro check` reports 2 type errors in template files (`Navbar.astro` `client:only` prop typing; `archive.astro` `PostForList[]` vs `Post[]`) — identical output on a pristine Fuwari clone, so they are upstream issues, not migration damage.
- **Cause:** Upstream template type mismatches at the pinned Astro/TS versions.
- **Fix:** Kept CI to what deploys need: the template's build/biome workflows were removed and only the Pages deploy workflow (install + `pnpm build`) remains. `pnpm astro check` is documented in the README as currently-red for pre-existing reasons; fix or upgrade the template before re-enabling it as a gate.

### 9.4 Bulk import of 221 posts from phuchungbhutia.github.io
- **Problem:** Copying another Hugo-style blog (`content/posts/*.md`, YAML front matter with `date`/`categories`/`summary`/`ShowToc`) into Fuwari's schema (`published`, single `category`, `tags`) without breaking the build or mangling 221 files by hand.
- **Cause:** Schema differences: source allows multiple `categories`, optional `summary` instead of `description`, Hugo shortcode syntax in some bodies, one file with no front matter at all, and one filename containing `=` (unsafe in URLs).
- **Fix:** One-off conversion script: `date` → `published` (date part only), `description` falling back to `summary`, first category kept (215/221 posts had more than one — the rest of their categories are dropped, tags are preserved), duplicate `# Title` headings stripped, `=` in filenames replaced with `-`, and the single frontmatter-less post given a title from its first heading and a date from its filename prefix (`2026-08-04-ai.md` → "Introduction", 2026-08-04). 20 posts contain Hugo `{{ }}` shortcode-like text which now renders literally — bodies were otherwise left untouched. No local image assets needed copying (the only image references in the corpus are placeholder paths inside one post's examples).
- **Verification:** `pnpm build` passes with all 225 posts (Pagefind indexed 226 pages incl. About); homepage pagination, an imported post, and the handled frontmatter-less post checked in a local preview.

### 9.5 Folio Lite restyle of the Astro homepage (two gotchas)
- **Problem:** Restyling the Fuwari home page to the folio-lite portfolio look (hero/about/work/contact, warm paper palette, Bricolage Grotesk + IBM Plex type) — the new hero sections silently never rendered, and restyled card titles were near-invisible in dark mode.
- **Cause:** (1) The first-page check used `page.current`, but Astro's paginate object exposes `page.currentPage` (as the existing Pagination component shows), so `isFirstPage` was always false. (2) The rewritten `PostCard` title dropped the original explicit text-color classes and inherited a dark-mode-unaware color.
- **Fix:** `page.currentPage === 1`; explicit `text-black/90 dark:text-white/90` on card titles. Also in this pass: banner image disabled, theme hue set to 25 with fixed warm `--page-bg`/`--card-bg` pairs, IBM Plex Sans/Mono + Bricolage Grotesk loaded in `Layout.astro`, sidebar hidden on the home page only via a new `showSidebar` prop on `MainGridLayout` (post/archive pages keep it). Folio-lite itself is a Next.js portfolio with no blog system, so its look was re-implemented in Astro markup rather than adopting the Next stack.
- **Verification:** Two consecutive `pnpm build` passes; fresh-tab home screenshots in light and dark (hero, about, work grid) plus a post-page check; no console errors.

## 5. 8. Template redesign (elejeune-style dark theme)
### 8.1 Duplicate post-title heading survived `stripFrontMatter()` on CRLF posts
- **Problem:** After the redesign, every article showed the post title twice (page `<h2>` plus the post's own `# Title` heading), even though `stripFrontMatter()` was supposed to drop the leading heading when it equals the title.
- **Cause:** The post files use CRLF line endings. The heading test `/^#\s+(.*)$/` never matched because `.` excludes `\r` and `$` then cannot reach end-of-line past the trailing CR — the captured title kept its `\r` and the regex failed silently.
- **Fix:** Trim the candidate line before matching (`lines[i].trim()`), which also drops the CR. Verified in-browser: the article now starts with the body text and the first real section heading.
- **Also in this pass:** posts gained optional `date:`/`tags:` front matter (dates taken from git history, not invented) and `scripts/generate-blogs-json.js` copies them into `blogs.json` only when present, so older posts without them keep working.

---
*Last updated 2026-12-17 alongside the Folio Lite-style homepage restyle (§9.5); earlier same-week entries cover the Fuwari/Astro migration (§9.1–9.3) and the bulk post import (§9.4). The elejeune-style redesign (§8) shipped 2026-12-16 and was superseded by the Fuwari migration (§9). Add an entry whenever a problem costs more than 15 minutes to diagnose.*
