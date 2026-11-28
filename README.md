# TECHNOVA 2026 — INNOVATE. BUILD. COMPETE.

**Organizer:** ITM Skills University (Navi Mumbai, Maharashtra, India)  
**Event Date:** 15 December 2026  
**Architecture:** Multi-file static web application (`index.html`, `css/styles.css`, `js/main.js`)

---

## Project Overview

**TECHNOVA 2026** is an experimental, interaction-first technology festival website built without external JS frameworks or build tools. Rather than a conventional event landing page, it delivers a tactile, editorial digital playground featuring asymmetric Bento grids, a recurring interactive flag visual language, kinetic typography, and a complete registration flow backed by `localStorage`.

---

## Design Philosophy

The visual system unifies five complementary design languages into one cohesive stylesheet:

- **Neo-Brutalism (Primary):** `3px` Ink Black (`#171717`) borders, hard offset drop shadows (`4px`–`14px`), high-contrast flat color blocks, and crisp zero-radius geometry.
- **Bento Grid System:** Asymmetric multi-column grids in both the Hero and Festival Information sections with unequal card footprints and individual click-to-expand modules.
- **Swiss Editorial Design:** Oversized condensed display numerals (`Barlow Condensed`), `clamp()`-scaled display headlines, structured technical coordinate labels (`Space Mono`), and deliberate whitespace.
- **Memphis Design:** Playful geometric SVG compositions, interactive shape remixing, halftone/diagonal crosshatches, and draggable festival stickers.
- **Signature Flag System:** Integrated across the experience via an animated pointer-responsive hero SVG flag, swallowtail `clip-path` CTA buttons, folded-corner badges, tilted marquee ribbons, and activity category pennants.

### Color Palette

| Token | Hex |
|---|---|
| Warm Off-White (Background) | `#F5F2E9` |
| Ink Black (Primary Ink & Borders) | `#171717` |
| Electric Blue | `#465CFF` |
| Acid Lime | `#D9FF43` |
| Hot Orange | `#FF7448` |
| Lavender | `#B9A5FF` |
| Soft Grey | `#E5E3DC` |

---

## Technologies Used

- **HTML5:** Semantic landmarks (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`), accessible ARIA attributes (`aria-expanded`, `aria-selected`, `role="listbox"`, `aria-live`).
- **CSS3:** CSS Custom Properties, CSS Grid, Flexbox, `clip-path`, `clamp()`, CSS keyframe animations, `@media (prefers-reduced-motion: reduce)`, responsive breakpoints (`1080px`, `768px`).
- **Vanilla JavaScript (ES6+):** `IntersectionObserver` (scroll reveals, active nav tracking, viewport counter triggers), `PointerEvent` (custom cursor, magnetic CTAs, draggable stickers), `requestAnimationFrame` (hero flag wave & cursor interpolation), `localStorage` persistence.
- **Google Fonts:** `Barlow Condensed`, `Space Grotesk`, `Inter`, and `Space Mono` (with clean system font fallbacks).

---

## Key Features

1. **Sticky Scroll-Aware Navigation + Scroll Progress Bar:** Transparent initial header transitioning on scroll, active section indicator via `IntersectionObserver`, and a full-screen animated mobile overlay menu.
2. **Asymmetric Hero Bento & Live Waving SVG Flag:** Split-text reveal for `TECH NOVA 2026`, pointer-reactive 3D flag tilt + live fabric Bezier wave + palette toggle, rotating registration stamp, draggable desktop stickers, and live scroll depth bar.
3. **Interactive Manifesto (`#about`):** Animated viewport counters (`03 ACTIVITIES`, `01 COMMUNITY`, `∞ INFINITE POSSIBILITIES`) and a clickable Memphis geometry remix canvas.
4. **5-Tile Dynamic Bento Grid:** Distinct layouts for each pillar with keyboard-accessible click-to-expand specification drawers.
5. **Three Interactive Activity Worlds (`#activities`):**
   - **01 CodeStorm** (Electric Blue + interactive terminal card)
   - **02 AI Innovators** (Lavender & Acid Lime + animated neural network graph)
   - **03 RoboWars** (Hot Orange & Black + industrial hazard backdrop & spinning mechanical gears)
   - Every activity CTA automatically selects that activity in the registration form and scrolls smoothly to `#register`.
6. **Neo-Brutalist Registration & Live Pass Preview (`#register`):**
   - Live participant pass card updating as you type your name or choose an activity.
   - Accessible custom dropdown selector with keyboard navigation.
   - Client-side required and email format validation with inline errors.
   - Generates a unique registration ID (`TN26-CS-XXXX`, `TN26-AI-XXXX`, `TN26-RW-XXXX`), persists entries to `localStorage`, resets the form, and displays a custom `YOU'RE IN!` confirmation ticket with a one-click ID copy button.

---

## Project Structure

```text
TECHNOVA-2026/
├── index.html        # Semantic HTML5 markup
├── css/
│   └── styles.css    # Design tokens, Bento/Flag styles, animations, responsive rules
├── js/
│   └── main.js       # Interaction engine, custom cursor, validation, localStorage
└── README.md
```

## How to Run

No build step, server, or `npm install` is required.

1. Open `TECHNOVA-2026/index.html` directly in any modern browser (Chrome, Firefox, Safari, or Edge).
2. Or serve the folder locally if preferred:
   ```bash
   cd TECHNOVA-2026
   python3 -m http.server 8080
   ```
   Then visit `http://localhost:8080`.

---

## Testing Performed

- **HTML/JS Syntax & Structure Check:** Verified valid HTML5 structure, zero external script/CSS dependencies beyond Google Fonts, and clean inline JavaScript execution with no syntax errors.
- **Interactive Flows Verified:**
  - Activity `REGISTER FOR ...` buttons populate the hidden input, update the custom dropdown and Live Pass Preview colors, and scroll to `#register`.
  - Form validation blocks empty names, malformed emails, and missing activity selections with inline error messages, and generates unique IDs into `localStorage` on valid submit.
  - Expandable Bento cards and Activity Event Briefs toggle `aria-expanded` cleanly via mouse and keyboard (`Enter` / `Space`).
  - Mobile overlay menu opens, traps visual focus cleanly, closes via `CLOSE ✕`, link click, or `Escape`.

---

## Improvement Made After Testing & Critique

During the post-implementation critical design review, `.mobile-nav-links` was found to have a non-standard `my: auto;` declaration instead of `margin-block: auto;`, and the hero hover tags (`data-reveal-tag`) risked clipping on narrower viewports. Both were fixed directly in `index.html`, alongside adding live activity-color synchronization to the registration pass preview, animated neural links in AI Innovators, scroll parallax for decorative elements, and a one-click `COPY PASS ID` action on the confirmation ticket.

---

## Short Demonstration Guide

1. **First Viewport (Hero):** Move your pointer over the Electric Blue **Signature Banner** to tilt and ripple the waving SVG flag, click **SHIFT PALETTE** to cycle colors, drag the `EXP-26` or `LAB // 01` stickers, and hover over `TECH` / `NOVA` / `2026` to reveal technical tags.
2. **Manifesto & Bento Grid:** Scroll down to watch the counters (`03`, `01`, `∞`) animate into view, tap the Memphis geometry sculpture to remix its colors, and click any of the 5 Bento tiles to expand event details.
3. **Activity Worlds:** Expand `+ EVENT BRIEF` on **CodeStorm**, **AI Innovators**, or **RoboWars**, then click any **REGISTER FOR ... ↗** button to watch the form pre-select that event and update the Live Pass Preview.
4. **Registration:** Submit an empty form to see inline validation, then enter a valid name and email to generate your `TN26-...` pass saved in `localStorage` and test **COPY PASS ID**.
