// Generates Storybook MDX wrappers for the host repo's research library
// (docs/*.md at repo root). Wrappers live in src/docs/ and import the
// markdown via Vite `?raw`, so Storybook shows the single source of truth
// in a browser - no copied/duplicated content. Re-run when docs change:
//   node scripts/gen-docs.mjs
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const pkgRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const docsDir = join(pkgRoot, '..', '..', 'docs');
const outDir = join(pkgRoot, 'src', 'docs');
mkdirSync(outDir, { recursive: true });

const files = readdirSync(docsDir)
  .filter(f => /^\d+-.+\.md$/.test(f) || f === 'AGENTS.md')
  .sort((a, b) => (a === 'AGENTS.md' ? -1 : b === 'AGENTS.md' ? 1 : a.localeCompare(b)));

for (const fname of files) {
  const text = readFileSync(join(docsDir, fname), 'utf8');
  const h1 = text.match(/^# (.+)$/m)?.[1]?.trim() ?? fname;
  const label = fname === 'AGENTS.md' ? 'Contents' : h1.replace(/^\d+ - /, '');
  const varName = 'md' + (fname === 'AGENTS.md' ? 'Index' : fname.split('-')[0]);
  const mdx = [
    `import { Meta, Markdown } from '@storybook/addon-docs/blocks';`,
    `import ${varName} from '../../../../docs/${fname}?raw';`,
    '',
    `<Meta title="Research/${label}" />`,
    '',
    `<Markdown>{${varName}}</Markdown>`,
    '',
  ].join('\n');
  writeFileSync(join(outDir, fname.replace(/\.md$/, '.mdx')), mdx);
  console.log(`${fname} -> Research/${label}`);
}
console.log(`generated ${files.length} wrapper pages`);
