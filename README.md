# Francisco Ferrer — Portfolio Website (Stage 3: Interactive SVG Architecture & Apple-Style Motion)

## What's Included in Stage 3
- **`diagrams.js`**: Renders 6 bilingual (`EN` / `ES`) interactive SVG workflow and architecture diagrams driven by `content.json`, complete with scroll-triggered SVG stroke drawing (`stroke-dashoffset`), pointer/keyboard node inspection, and `prefers-reduced-motion` support.
- **`animations.js`**: Apple-style scrubbed scroll choreography (`GSAP + ScrollTrigger`) with multi-plane hero depth parallax, scroll-illuminated narrative text, scrubbed card scaling, and 3D tilt on the `FF` identity card.
- **`content.json`**: Single source of truth for all copy, experience, credentials, setup specs, and interactive diagram nodes in English and Spanish.
- **`resume.html` & `resume.css`**: Synchronized printable CV ready for clean PDF export.

## How to Run Locally
Open a terminal inside this folder and run:
```bash
npx serve .
```
Or open `index.html` using VS Code **Live Server**.
