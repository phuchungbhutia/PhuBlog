import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function fail(msg) { console.error('FAIL ' + msg); process.exit(1); }
function check(cond, msg) { if (!cond) fail(msg); }
function mdFiles(dir, out) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) mdFiles(full, out);
    else if (ent.name.endsWith('.md')) out.push(full);
  }
  return out;
}
const data = JSON.parse(fs.readFileSync(path.join(root, 'blogs.json'), 'utf8'));
check(Array.isArray(data) && data.length > 0, 'blogs.json must be a non-empty array');
const indexed = new Set();
for (const e of data) {
  check(e.title && e.category && e.description, 'entry missing title/category/description: ' + JSON.stringify(e));
  check(typeof e.file === 'string', 'entry missing file: ' + JSON.stringify(e));
  check(fs.existsSync(path.join(root, e.file)), 'referenced post file missing: ' + e.file);
  indexed.add(path.normalize(path.join(root, e.file)));
}
const posts = mdFiles(path.join(root, 'blogs'), []);
for (const p of posts) {
  check(indexed.has(path.normalize(p)), 'post not indexed in blogs.json (needs title:/category:/description: in first 10 lines): ' + path.relative(root, p));
}
console.log('PASS PhuBlog contract check (' + data.length + ' posts indexed)');
