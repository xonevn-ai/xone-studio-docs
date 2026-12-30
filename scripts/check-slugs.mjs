#!/usr/bin/env node
// The pages the app opens must exist in both languages, and every Vietnamese page must keep the
// structure of its English twin (the app's Assistant index pairs sections by position).
//
//   node scripts/check-slugs.mjs [path/to/DeviceSlugs.cs]
//   XONE_APP_REPO=../Xone-Studio-Desktop node scripts/check-slugs.mjs
//   node scripts/check-slugs.mjs <DeviceSlugs.cs> --update-snapshot
//
// DeviceSlugs.cs lives in the app repo (the Presentation project, Assistant/DeviceSlugs.cs).
// Without it, the list saved in scripts/device-slugs.txt is used, so CI runs without the app repo.
// Checks:
//   - the home page, start-here/first-track, plugins and every devices/… page in DeviceSlugs.cs
//     exist at the root (English) and under vi/
//   - every English page has a Vietnamese twin and the other way round
//   - twins have the same number of `## ` sections and the same <At id> anchors in the same order
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const docs = path.join(root, 'src/content/docs');
const snapshot = path.join(root, 'scripts/device-slugs.txt');
const args = process.argv.slice(2);
const update = args.includes('--update-snapshot');
const given = args.find((a) => !a.startsWith('--'));
// Found under src/managed of the app repo, whatever the project folder is called.
const findSlugs = (repo) => {
  const managed = path.join(repo, 'src/managed');
  if (!fs.existsSync(managed)) return undefined;
  for (const project of fs.readdirSync(managed)) {
    const file = path.join(managed, project, 'Assistant/DeviceSlugs.cs');
    if (fs.existsSync(file)) return file;
  }
  return undefined;
};
const fromRepo = process.env.XONE_APP_REPO ? findSlugs(process.env.XONE_APP_REPO) : undefined;
const errors = [];

// ── device pages ────────────────────────────────────────────────────────────────────
/** The pages under devices/ named in DeviceSlugs.cs's three arrays ("" = no page). */
export function parseDeviceSlugs(cs) {
  const pages = [];
  for (const name of ['Instruments', 'AudioEffects', 'MidiEffects']) {
    const m = cs.match(new RegExp(String.raw`string\[\]\s+${name}\s*=\s*\[([\s\S]*?)\];`));
    if (!m) throw new Error(`DeviceSlugs.cs: array ${name} not found`);
    for (const s of m[1].matchAll(/"([^"]*)"/g)) if (s[1]) pages.push('devices/' + s[1]);
  }
  return pages;
}

let devicePages;
const csFile = given ?? fromRepo;
if (csFile) {
  devicePages = parseDeviceSlugs(fs.readFileSync(csFile, 'utf8'));
  console.log(`device pages: ${devicePages.length} from ${csFile}`);
  if (update) {
    fs.writeFileSync(snapshot, devicePages.join('\n') + '\n');
    console.log(`wrote ${path.relative(root, snapshot)}`);
  } else if (fs.existsSync(snapshot)) {
    const saved = fs.readFileSync(snapshot, 'utf8').split(/\r?\n/).filter(Boolean);
    if (saved.join('\n') !== devicePages.join('\n'))
      console.warn('note: scripts/device-slugs.txt differs from DeviceSlugs.cs — run with --update-snapshot');
  }
} else {
  devicePages = fs.readFileSync(snapshot, 'utf8').split(/\r?\n/).filter(Boolean);
  console.log(`device pages: ${devicePages.length} from scripts/device-slugs.txt (pass DeviceSlugs.cs to check the app's list)`);
}
if (devicePages.length === 0) errors.push('no device pages found');

// ── pages on disk ───────────────────────────────────────────────────────────────────
const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)],
  );
const slugOf = (f) =>
  path.relative(docs, f).split(path.sep).join('/').replace(/\.mdx?$/, '').replace(/(^|\/)index$/, '');
const en = new Map();
const vi = new Map();
for (const f of walk(docs).filter((f) => /\.mdx?$/.test(f))) {
  const slug = slugOf(f);
  if (slug === 'vi' || slug.startsWith('vi/')) vi.set(slug === 'vi' ? '' : slug.slice(3), f);
  else en.set(slug, f);
}

const required = ['', 'start-here/first-track', 'plugins', ...devicePages];
for (const page of required) {
  if (!en.has(page)) errors.push(`missing English page: /${page}${page ? '/' : ''}`);
  if (!vi.has(page)) errors.push(`missing Vietnamese page: /vi/${page}${page ? '/' : ''}`);
}

// ── twins ───────────────────────────────────────────────────────────────────────────
const body = (file) => fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').replace(/^---\n[\s\S]*?\n---\n/, '');
const sections = (text) => {
  let fence = false;
  let n = 0;
  for (const line of text.split('\n')) {
    if (line.trimStart().startsWith('```')) fence = !fence;
    if (!fence && line.startsWith('## ')) n++;
  }
  return n;
};
const anchors = (text) => [...text.matchAll(/<At\s+id="([^"]*)"\s*\/>/g)].map((m) => m[1]);
const hasTitle = (file) => /^---\r?\n[\s\S]*?^title:\s*\S/m.test(fs.readFileSync(file, 'utf8'));

for (const [page, file] of en) {
  if (!hasTitle(file)) errors.push(`${page || 'index'}: no title`);
  const twin = vi.get(page);
  if (!twin) {
    if (!required.includes(page)) errors.push(`no Vietnamese twin: ${page || 'index'}`);
    continue;
  }
  if (!hasTitle(twin)) errors.push(`vi/${page}: no title`);
  const a = body(file);
  const b = body(twin);
  if (sections(a) !== sections(b))
    errors.push(`vi/${page}: ${sections(b)} "## " sections, the English page has ${sections(a)}`);
  if (anchors(a).join(' ') !== anchors(b).join(' ')) errors.push(`vi/${page}: <At> anchors differ from the English page`);
}
for (const page of vi.keys()) if (!en.has(page)) errors.push(`Vietnamese page without an English one: vi/${page}`);

if (errors.length) {
  for (const e of errors) console.error('✗ ' + e);
  console.error(`\n${errors.length} problem(s)`);
  process.exit(1);
}
console.log(`ok: ${en.size} English and ${vi.size} Vietnamese pages; all ${required.length} app pages exist in both`);
