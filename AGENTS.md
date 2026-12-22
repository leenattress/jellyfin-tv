# AGENTS.md

## Hard rule: no em dashes

Never use the em dash character (U+2014) anywhere in this repo - not in
prose, docs, code comments, UI strings, templates, or commit messages.
Rewrite with a comma, a colon, parentheses, or a spaced hyphen (-)
instead. If you find one, remove it. To purge existing occurrences,
run the script (idempotent, skips node_modules/dist/.git):

```bash
node scripts/strip-emdash.mjs
```

Verify with: `grep -rn $'\u2014' --exclude-dir=node_modules
--exclude-dir=.git --exclude-dir=dist --exclude-dir=storybook-static
--exclude-dir=.agents .` (expect no matches).

## React best practices (required for all React work)

This repo vendors the Vercel React Best Practices skill locally at
`.agents/skills/vercel-react-best-practices/SKILL.md` (standard cross-tool
skills location, not tool-specific) (source:
https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices).

For **all** React work in this repository - writing, reviewing, or
refactoring components, hooks, data fetching, or bundle-affecting imports -
load and follow that skill first (invoke it via the skill tool when
available, otherwise read the SKILL.md and the relevant `rules/` files it
points to). Prioritised rule categories: async waterfalls, bundle size,
client data fetching, re-render optimisation, rendering, JavaScript
performance.

This app is a static Vite SPA (no Next.js, no SSR/server components) served
by nginx, so skip Next.js/server-only rules where they don't apply and use
the client/bundle/rerender/js rules.

## TV UX research docs (consult before TV/UX decisions)

This repo has a research library under `docs/` - start at
`MANIFESTO.md` (the design-system distillation: goal, ten principles,
five-layer architecture, theming rules, quality gates), then
`docs/AGENTS.md` (table of contents: what each document covers and when
to consult it). When a task involves
TV interaction design - focus/D-pad navigation, the EPG grid, playback
controls, legibility/layout/colour, low-end performance, artwork,
errors/sign-in/settings, or content organisation - **read the relevant
docs/ document(s) first** and follow their attributed guidance
(original combined report preserved in git history at `d39dbc5`;
curated source list in `LINKS.md`).

## Package manager

Use **pnpm** exclusively (`pnpm install`, `pnpm add`, `pnpm run <script>`).
Never npm or yarn in this repo.
