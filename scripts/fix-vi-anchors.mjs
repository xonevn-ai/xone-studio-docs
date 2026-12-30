#!/usr/bin/env node
// Vietnamese pages keep the English link fragments ("#the-snap-grid") when they are translated,
// but their headings — and so the heading ids Starlight makes — are Vietnamese. This rewrites
// each fragment in a vi/ page to the id of the matching heading in the Vietnamese target page,
// matched by position (the n-th "##" of the English page ↔ the n-th "##" of its twin, same for
// "###"…). Run after translating or editing headings:  node scripts/fix-vi-anchors.mjs [--check]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import GithubSlugger from 'github-slugger';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const docs = path.join(root, 'src/content/docs');
const check = process.argv.includes('--check');

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)],
  );
const slugOf = (f) =>
  path.relative(docs, f).split(path.sep).join('/').replace(/\.mdx?$/, '').replace(/(^|\/)index$/, '');
const files = new Map(walk(docs).filter((f) => /\.mdx?$/.test(f)).map((f) => [slugOf(f), f]));

const plain = (h) =>
  h
    .replace(/<Kbd>(.*?)<\/Kbd>/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/[*_`]/g, '')
    .trim();

/** Headings of a page: [{ level, id }], ids as Starlight makes them (github-slugger). */
const cache = new Map();
function headings(slug) {
  if (cache.has(slug)) return cache.get(slug);
  const file = files.get(slug);
  if (!file) return null;
  const text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').replace(/^---\n[\s\S]*?\n---\n/, '');
  const slugger = new GithubSlugger();
  const out = [];
  let fence = false;
  for (const line of text.split('\n')) {
    if (line.trimStart().startsWith('```')) fence = !fence;
    const m = !fence && line.match(/^(#{2,6})\s+(.*?)\s*#*\s*$/);
    if (m) out.push({ level: m[1].length, id: slugger.slug(plain(m[2])) });
  }
  cache.set(slug, out);
  return out;
}

/** The page a link points to, from the page it is on (Starlight URLs end in "/"). */
function target(fromSlug, href) {
  if (href === '') return fromSlug;
  const parts = fromSlug ? fromSlug.split('/') : [];
  for (const seg of href.split('/').filter(Boolean)) {
    if (seg === '.') continue;
    if (seg === '..') parts.pop();
    else parts.push(seg);
  }
  return parts.join('/');
}

let changed = 0;
let unresolved = 0;
for (const [slug, file] of files) {
  if (!slug.startsWith('vi/') && slug !== 'vi') continue;
  const text = fs.readFileSync(file, 'utf8');
  const out = text.replace(/(\]\(|href=")([^)"\s#]*)#([^)"\s]+)/g, (all, open, href, frag) => {
    if (/^[a-z]+:/i.test(href)) return all;
    const viPage = target(slug, href);
    const enPage = viPage === 'vi' ? '' : viPage.replace(/^vi\//, '');
    const en = headings(enPage);
    const vi = headings(viPage);
    if (!en || !vi) return all;
    if (vi.some((h) => h.id === frag) && !en.some((h) => h.id === frag)) return all; // already Vietnamese
    const i = en.findIndex((h) => h.id === frag);
    if (i < 0) {
      unresolved++;
      console.warn(`${slug}: #${frag} is not a heading of ${enPage || 'index'}`);
      return all;
    }
    const { level } = en[i];
    const nth = en.slice(0, i).filter((h) => h.level === level).length;
    const twin = vi.filter((h) => h.level === level)[nth];
    if (!twin) {
      unresolved++;
      console.warn(`${slug}: no heading ${nth + 1} of level ${level} in ${viPage}`);
      return all;
    }
    if (twin.id === frag) return all;
    changed++;
    return `${open}${href}#${twin.id}`;
  });
  if (out !== text && !check) fs.writeFileSync(file, out);
}
console.log(`${check ? 'would rewrite' : 'rewrote'} ${changed} fragment(s); ${unresolved} not resolved`);
if (check && changed) process.exit(1);
