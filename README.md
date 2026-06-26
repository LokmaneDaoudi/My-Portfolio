# Lokmane ✲ Portfolio

A motion & sound designer portfolio built with React + Vite. The UI is a
faithful reconstruction of the structure and interaction model of a
sound-gated reel site, rebranded to "Lokmane" with placeholder projects and
verified Unsplash photography standing in for the original videos.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build to dist/
npm run preview  # serve the build
```

## What's here

- **Sound-gate intro** (`src/components/IntroGate.jsx`) — preloader counter,
  showreel still, looping marquee, and the `enter with sound` /
  `enter without sound` choice.
- **Ambient sound** (`src/lib/audioEngine.js`) — a soft drone generated in the
  browser via the Web Audio API, started from the user gesture. No audio file
  to break; toggle it any time from the header.
- **Routing** (`src/App.jsx`) — `/` works, `/work/:slug` project detail,
  `/about`, `/contact`, plus a 404. Animated page transitions via Framer Motion.
- **Works gallery** (`src/pages/Works.jsx`) — staggered two-column grid with
  hover motion; videos in the source are stills here.
- **Custom cursor**, full-screen menu overlay, and a footer call to action.

## Make it yours

- Name, role, email, socials: `src/data/site.js`
- Projects, copy, and image IDs: `src/data/projects.js`
- Design tokens (color, type, spacing, motion): `src/index.css`

All imagery is loaded from Unsplash at request time. Every photo ID in
`projects.js` was verified to return HTTP 200 before shipping.

## Accessibility & motion

- `prefers-reduced-motion` is honored globally (CSS) and in Framer
  (`MotionConfig reducedMotion="user"`); the marquee and entrance choreography
  stand down.
- The custom cursor only activates for fine pointers; touch keeps the native one.
- Skip link, focus-visible outlines, keyboard-dismissable menu (Esc).
