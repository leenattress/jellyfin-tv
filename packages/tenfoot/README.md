# tenfoot

**TenFoot** is a reusable, themable design system for television
interfaces - focus-first React components and tokens for lean-back,
10-foot interaction. It is developed here inside a host TV app, but is
packaged to be lifted into its own repository and reused anywhere.

## Develop

```bash
pnpm install                      # workspace install (from repo root)
pnpm --filter tenfoot storybook   # Storybook on :6006
pnpm --filter tenfoot typecheck   # tsc --noEmit (strict)
pnpm --filter tenfoot build-storybook
```

From the repo root, `pnpm run storybook` and
`pnpm run typecheck:tenfoot` shortcut the same commands.

## Structure

- `src/tokens.ts` - the theme contract (`TenfootTheme`): colour steps,
  type floors, safe-area spacing, radius, focus ring, motion.
  `themeStyleVars()` flattens a theme to CSS custom properties.
- `src/tenfoot.css` - component styles keyed off `--tf-*` custom
  properties (fallbacks mirror the default theme).
- `src/components/` - primitives (`SafeArea`, `Button`, …), each with a
  co-located `*.stories.tsx`.
- `src/index.ts` - public surface. `exports` in `package.json` exposes
  `.` (entry) and `./styles.css`.
- `src/docs/` - generated Storybook wrappers (`*.mdx`) around the host
  repo's research library (`docs/*.md`, docs 01–23 + contents). Each
  imports its markdown via Vite `?raw`, so Storybook - browsable via
  `pnpm run storybook`, sidebar section **Research** - always shows the
  single source of truth; nothing is copied. Regenerate after adding
  docs: `node scripts/gen-docs.mjs` (or `pnpm gen-docs` in-package).
  These wrappers are dev/doc-only; they are not part of the runtime
  package surface.

## Using it

Consumers depend on the package and import its styles once:

```tsx
import 'tenfoot/styles.css';
import { SafeArea, Button, themeStyleVars } from 'tenfoot';

<div style={themeStyleVars() /* or a custom theme */}>
  <SafeArea>
    <Button variant="primary">Watch</Button>
  </SafeArea>
</div>
```

React 19 is a peer dependency; TypeScript is used in-package only -
consumers can import the TS source directly (bundlers handle it) or
build declarations with `tsc` (`emitDeclarationOnly` is set).

## Moving to its own repo

Runtime code is self-contained: no imports from the host app. (The
exception is the dev-only `src/docs/` Storybook wrappers, which import
the host `docs/` via relative `?raw` paths.) To extract: copy
`packages/tenfoot/` to a new repo root, keep
`package.json`/`tsconfig.json`/`.storybook/`, drop `private` (or keep
it), and publish - either drop `src/docs/`+`scripts/gen-docs.mjs` or
copy the research `docs/` alongside and adjust the wrapper paths.
Host apps then depend on it as a normal npm/workspace package.

## Design direction

See the host repo's `MANIFESTO.md` (principles, five-layer architecture,
theming rules, quality gates) and its `docs/` research library
(docs 01–23) for the evidence behind every token and pattern here.
