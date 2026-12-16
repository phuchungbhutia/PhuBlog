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

## 4. 8. Template redesign (elejeune-style dark theme)
### 8.1 Duplicate post-title heading survived `stripFrontMatter()` on CRLF posts
- **Problem:** After the redesign, every article showed the post title twice (page `<h2>` plus the post's own `# Title` heading), even though `stripFrontMatter()` was supposed to drop the leading heading when it equals the title.
- **Cause:** The post files use CRLF line endings. The heading test `/^#\s+(.*)$/` never matched because `.` excludes `\r` and `$` then cannot reach end-of-line past the trailing CR — the captured title kept its `\r` and the regex failed silently.
- **Fix:** Trim the candidate line before matching (`lines[i].trim()`), which also drops the CR. Verified in-browser: the article now starts with the body text and the first real section heading.
- **Also in this pass:** posts gained optional `date:`/`tags:` front matter (dates taken from git history, not invented) and `scripts/generate-blogs-json.js` copies them into `blogs.json` only when present, so older posts without them keep working.

---
*Last updated 2026-12-16 alongside the elejeune-style template redesign (dark theme, post cards with date/tags, CRLF heading fix). Add an entry whenever a problem costs more than 15 minutes to diagnose.*
