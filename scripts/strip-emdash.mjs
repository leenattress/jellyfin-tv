// Strip every em dash (U+2014) from the repo, replacing it with a
// hyphen-minus. Hard rule (see AGENTS.md): no em dashes anywhere -
// prose, docs, comments, UI strings, templates. Use ", ", ": ", " - ",
// or parentheses instead.
//
// Usage: node scripts/strip-emdash.mjs
// Skips: .git, node_modules, dist, storybook-static, .agents (vendored
// skill), pnpm-lock.yaml, and binary-ish files (non-UTF8 reads).
// Note: this script itself refers to the character by escape only, so
// it stays clean under its own rule.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = join(import.meta.dirname, '..');
const SKIP_DIRS = new Set(['.git', 'node_modules', 'dist', 'storybook-static', '.agents']);
const SKIP_FILES = new Set(['pnpm-lock.yaml']);
const EM = '\u2014';

let filesChanged = 0;
let total = 0;

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const st = statSync(path);
    if (st.isDirectory()) {
      if (!SKIP_DIRS.has(name)) walk(path);
      continue;
    }
    if (SKIP_FILES.has(name)) continue;
    let text;
    try {
      text = new TextDecoder('utf-8', { fatal: true }).decode(readFileSync(path));
    } catch {
      continue; // binary or invalid UTF-8: leave alone
    }
    if (!text.includes(EM)) continue;
    const count = text.split(EM).length - 1;
    writeFileSync(path, text.split(EM).join('-'));
    filesChanged++;
    total += count;
    console.log(`${count}\t${relative(ROOT, path)}`);
  }
}

walk(ROOT);
console.log(`\nstripped ${total} em dashes from ${filesChanged} files`);
