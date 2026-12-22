# AGENTS.md

## React best practices (required for all React work)

This repo vendors the Vercel React Best Practices skill locally at
`.agents/skills/vercel-react-best-practices/SKILL.md` (standard cross-tool
skills location, not tool-specific) (source:
https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices).

For **all** React work in this repository — writing, reviewing, or
refactoring components, hooks, data fetching, or bundle-affecting imports —
load and follow that skill first (invoke it via the skill tool when
available, otherwise read the SKILL.md and the relevant `rules/` files it
points to). Prioritised rule categories: async waterfalls, bundle size,
client data fetching, re-render optimisation, rendering, JavaScript
performance.

This app is a static Vite SPA (no Next.js, no SSR/server components) served
by nginx, so skip Next.js/server-only rules where they don't apply and use
the client/bundle/rerender/js rules.

## TV UX research docs (consult before TV/UX decisions)

This repo has a research library under `docs/` — start at
`MANIFESTO.md` (the design-system distillation: goal, ten principles,
five-layer architecture, theming rules, quality gates), then
`docs/AGENTS.md` (table of contents: what each document covers and when
to consult it). When a task involves
TV interaction design — focus/D-pad navigation, the EPG grid, playback
controls, legibility/layout/colour, low-end performance, artwork,
errors/sign-in/settings, or content organisation — **read the relevant
docs/ document(s) first** and follow their attributed guidance
(original combined report preserved in git history at `d39dbc5`;
curated source list in `LINKS.md`).

## Package manager

Use **pnpm** exclusively (`pnpm install`, `pnpm add`, `pnpm run <script>`).
Never npm or yarn in this repo.
