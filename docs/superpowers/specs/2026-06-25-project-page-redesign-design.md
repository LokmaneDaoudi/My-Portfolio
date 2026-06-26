# Project page redesign — design

**Date:** 2026-06-25
**Status:** Implemented. NOTE (2026-06-25): the 3D refractive glass shards were descoped by the user after implementation — they're their own project. The "Glass" section below is retained for history but is NOT part of the shipped page. Shipped = layout + switching bar only, with no glass and no shatter-on-switch (switching is a plain crossfade).
**Scope:** `src/pages/ProjectDetail.jsx` and new supporting components only. No other page, the header, logo, menu, home, contact, or works listing changes.

## Goal

Replace the current project detail page with a reference-style immersive experience (modeled on aikawakenichi.com/journey): a giant faint title, big centered imagery in a vertical scroll column, slowly drifting photoreal 3D refractive glass shards, and a floating switching bar to move between projects. Fully minimal — summary and credits removed.

## Layout

- Light paper background (`--paper`).
- **Giant faint title:** the project title in Switzer, ~108px, light/oversized, low-contrast gray, sitting behind the imagery (non-interactive, `user-select:none`).
- **Image column:** big centered images in a vertical scroll column — hero first, then gallery images — large, with soft drop shadows, on the paper background.
- **No summary, no credits** — removed entirely.
- **Floating switching bar:** frosted, bottom center, fixed above the scroll.

## Glass (Option A + fallback)

- 6–10 true refractive 3D shards rendered in a dedicated WebGL canvas using Three.js.
- Material: `MeshPhysicalMaterial` with `transmission: 1`, `thickness`, `ior ≈ 1.5`, low `roughness`, and `dispersion`, lit by a `RoomEnvironment` PMREM environment map (same approach already used in `SpiralGL.jsx`).
- Shards drift slowly and continuously, catching/bending the image colors behind them.
- **On project switch:** glass shatters and re-forms while the page crossfades to the next project.
- **Fallback:** on `prefers-reduced-motion` or a weak GPU, shards are disabled entirely — a clean static page. No second material path is maintained; the fallback is simply "no shards."
- Shard count capped (~6–10) for transmission performance, which requires a render target.

## Switching bar (Option A)

- Frosted taupe pill, bottom center: `← arrow | thumbnail + Category | → arrow`.
- **Arrows:** previous / next project, looping around the full project list.
- **Hover peek:** hovering an arrow scales it up and shows a tooltip previewing the target project (e.g. `Next · Commercial → Halcyon`).
- **Center pill click:** returns to all works (home).
- **Each switch** triggers the glass shatter + crossfade transition.

## Data

No schema change to `src/data/projects.js`. Uses existing project fields: `category`, `thumb`, `hero`, `gallery`, `title`, `slug`. Reuses `getProject` and `nextProject`; adds a `prevProject(slug)` helper (mirror of `nextProject`, looping).

## Components

- **`GlassShards.jsx`** — self-contained WebGL canvas (Three.js). Sets up renderer, scene, PMREM/RoomEnvironment, shard meshes with `MeshPhysicalMaterial`, drift animation, and an imperative `shatter()` trigger. Honors reduced-motion / capability check and no-ops (renders nothing) when unsupported. Cleans up renderer/geometry/material on unmount.
- **`SwitchBar.jsx`** — the floating bar: prev/next arrows with hover peek tooltip, center category pill (thumbnail + category) linking home. Receives current project + prev/next project info and switch callbacks.
- **`ProjectDetail.jsx`** — rewritten to compose: giant faint title + vertical image column + `GlassShards` + `SwitchBar`. Manages the active slug, crossfade transition on slug change, and triggers the glass shatter on switch.

## Transitions

- Switching projects (via arrows) crossfades the image column and giant title to the new project and triggers `GlassShards.shatter()`.
- Crossfade implemented with framer-motion (already a dependency), keyed on slug.

## Out of scope

- Any change to home, contact, works listing, header, logo, or menu.
- Project data schema changes.
- New imagery sourcing (continues to use existing project image fields).

## Notes

- This directory is not a git repository, so the design document is not committed; it is saved to the path above for reference.
