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

## Anti-creep rule: no speculative TV design additions

Before adding a prop, variant, badge, pill, border, icon, spacing token, state,
animation, or decorative treatment, answer three questions in the change
description:

1. **Quote the research.** Which `docs/` section or `MANIFESTO.md` rule
   requires it? "Seen in a streaming/desktop/web app" is not evidence unless a
   TV research doc attributes it to TV constraints.
2. **Prove the gap.** Can an existing atom/molecule/token, label, fill,
   pattern, or state already do the job? Prefer the smallest existing primitive.
3. **Pass the deletion test.** What breaks if it is omitted? If the answer is
   "nothing important", do not add it; delete it instead.

Default answer is **no**. Extra variants and ornament pile up as visual noise
(docs 02, 07, 11, 12); when challenged, remove invented things (for example
dashed pills, accent bars on every now-tile, decorative grid borders) rather
than defending them. Ask the user when a design addition is still uncertain.

## TenFoot design system standard (mandatory for every component)

`packages/tenfoot` is built following atomic design (Brad Frost,
https://atomicdesign.bradfrost.com/). Every new component - and any
existing component when next touched - must satisfy all of this. No
exceptions, no "docs later". A component without its MDX docs page is
not finished.

### Atomic levels (composition flows upward only)

- **Atoms**: indivisible controls (Button, Badge). Import tokens only;
  never import molecules, organisms, or templates.
- **Molecules**: simple composites with one job (Card, search field).
  May use atoms.
- **Organisms**: functional sections (Shelf, Rail, Hero, focused
  details panel). May use molecules and atoms.
- **Templates**: layout shells taking slots/children, no data of their
  own (browse layout, guide layout). May use organisms.
- **Pages**: concrete screens wired to data. These live in stories or
  the host app, not in the package runtime.
- **Cross-cutting, outside the hierarchy**: foundations
  (`src/tokens.ts`, `src/tenfoot.css`) and the focus engine
  (`src/focus/`). Existing flat items in `src/components/` (Button,
  SafeArea) migrate into level folders when next touched; until then
  treat Button as an atom and SafeArea as a template-level layout
  utility.
- Storybook titles must carry the level prefix: `Atoms/`,
  `Molecules/`, `Organisms/`, `Templates/` (foundations: `Foundations/`,
  focus engine: `Focus/`).

### Required deliverables per component

1. TypeScript component, strict mode, tokens only: no hardcoded
   colours or sizes; consume theme tokens / `--tf-*` CSS variables.
   Every length is a cadence multiple (`calc(var(--cadence) * N)`) and
   every corner radius is the `radius.corner` token (1 cadence) via
   `--tf-radius-corner` - all elements, no exceptions outside the
   cadence definition itself, var() fallbacks, relative units
   (`%`, `ch`, unitless line-height), and media-query breakpoints
   (where var() is invalid). Focused, selected, and disabled states
   are never conveyed by colour alone.
2. Interactive elements participate in the focus engine (`Focusable`),
   with exactly one focused element at all times; modal surfaces use
   `FocusZone` trapping.
3. Stories (`*.stories.tsx`): at minimum the default state, the focused
   state, every variant, and the disabled/edge/empty states that apply,
   plus at least one realistic usage example. Stories must be drivable
   by keyboard alone where the component is interactive.
4. MDX documentation page (`*.mdx`, co-located with the component),
   containing all of:
   - what the component is, and when to use it;
   - when **not** to use it, and what to use instead;
   - a usage code example;
   - live `Canvas` embeds of the key stories;
   - an explicit **Do** list and **Don't** list for its use;
   - accessibility notes, theming notes, and known limits.
5. Research-grounded guidance: every Do/Don't item and usage claim must
   derive directly from `MANIFESTO.md` or the numbered documents in
   `docs/` - read the relevant research document(s) first (see the TV
   UX research section above) and follow their attributed guidance. Do
   not invent rules. Link each applicable claim to its research
   document with a relative markdown link from the MDX file (for
   example `../../../../docs/01-focus-and-navigation.md` from a file in
   `src/<level>/`; adjust for actual depth). The same documents are
   mirrored in Storybook under the Research sidebar section.

### Verification before committing component work

- `pnpm --filter tenfoot typecheck`
- `pnpm run lint`
- `pnpm --filter tenfoot build-storybook`, and confirm the new story
  and docs entries exist in `storybook-static/index.json`
- zero U+2014 characters (see the hard rule above); run
  `node scripts/strip-emdash.mjs` if needed

## Package manager

Use **pnpm** exclusively (`pnpm install`, `pnpm add`, `pnpm run <script>`).
Never npm or yarn in this repo.
