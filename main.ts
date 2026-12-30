// Boost X entry for the 2026-12-29 round (Node 22+, standard library only).
// The scored artefacts are the four quote posts named in POSTS.json; this
// program's only job is to hand that list to the grader unchanged, after a
// sanity pass so a malformed list fails loudly here instead of silently.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const sourceDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const raw = readFileSync(join(sourceDir, 'POSTS.json'), 'utf8');
const parsed: unknown = JSON.parse(raw);

if (
  typeof parsed !== 'object' ||
  parsed === null ||
  !Array.isArray((parsed as { posts?: unknown }).posts)
) {
  console.error('POSTS.json must be an object with a "posts" array');
  process.exit(1);
}

const posts = (parsed as { posts: unknown[] }).posts;
if (posts.length === 0 || posts.length > 4) {
  console.error(`expected between 1 and 4 posts, found ${posts.length}`);
  process.exit(1);
}

const postPattern = /^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/;
for (const post of posts) {
  if (typeof post !== 'string' || !postPattern.test(post)) {
    console.error(`not an X post address: ${String(post)}`);
    process.exit(1);
  }
}

if (new Set(posts).size !== posts.length) {
  console.error('POSTS.json lists the same post more than once');
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, 'POSTS.json'), raw);
console.log(`handed over ${posts.length} post address(es)`);
