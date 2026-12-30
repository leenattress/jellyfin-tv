# Handoff

## Current focus

- The focused-programme info panel (`FocusedProgramme`) is being adjusted for artwork defaults.
- Next desired state: default artwork is **medium horizontal** (`artworkAspect="banner"`, `artworkSize="md"`), not medium vertical poster.
- Horizontal artwork is still needed for the demo fixtures. TVmaze's `/shows/{id}/images` endpoint exposes landscape `background` images (usually 1920x1080); fetch those into `packages/tenfoot/media/` and use them for programmes that default to banner artwork. Keep the `poster` aspect option available for vertical poster artwork.

## Recently completed

- EPG decomposed into reusable organisms/molecules under `packages/tenfoot/src/{atoms,molecules,organisms,templates}`; `Guide` is the reusable EPG organism and `GuidePage` is the page template composing `Rail` + `FocusedProgramme` + `Guide`.
- `GuidePage` has focused panel above the EPG and `showFocusedProgramme` to hide it; dedicated `WithoutFocusedProgramme` story exists.
- EPG details: time-anchored focus, paging/follow-now, loading/stale notices, DST fold labels, repaired overlap state, UK channel logos, hundreds-friendly `ChannelInfo`, current channel/playing show highlighting from `currentChannelId`.
- Themes now define semantic colour tokens directly (`bg`, `panel`, `cell`, `border`, `text`, `muted`, `accent`, `secondary`, `danger`, `warning`, `success`, `info`); presets have neutrals tinted toward the primary. `ThemeBar` controls preset, primary/secondary, font stack, and corners.
- `Foundations/Tokens` shows semantic colour swatches and `Example Theme Presets` with copyable CSS variable blocks.
- Anti-creep rule added to `AGENTS.md`; visible design simplification removed decorative borders, dashed pills, and invented ornaments.

## Verification commands

```bash
pnpm --filter tenfoot typecheck
pnpm --filter tenfoot build-storybook
pnpm run lint
```
