# OFFSCRIPT. Visual Identity

## Brand

OFFSCRIPT. is a place to discover films and series through the people who watch them. It puts personal taste, thoughtful recommendations, and conversation ahead of the feed.

**Brand idea:** Go off script.  
**Positioning:** Film and television discovery shaped by people, not just algorithms.  
**Personality:** Curious, opinionated, welcoming, independent, and a little cinematic.

The identity should feel like an editorial culture magazine crossed with a lively film-club conversation: expressive without being precious, and social without feeling like a generic social network.

## Logo and wordmark

- Write the name as **OFFSCRIPT.** in uppercase, including the final period.
- Use the wordmark in the condensed display face where available; the period is the lime accent.
- Keep the wordmark simple and high contrast. Do not invent a separate symbol or alter the letterforms.
- On dark backgrounds, use warm off-white lettering with a lime period. Use a single-color version only when the accent cannot be reproduced.
- Leave clear space around the wordmark at least equal to the cap height of its letters.

## Color

The palette is deliberately restrained so artwork and people remain the focus.

| Role       | Color          | Hex       | Use                                                             |
| ---------- | -------------- | --------- | --------------------------------------------------------------- |
| Background | Near-black     | `#171717` | Primary page and navigation background                          |
| Surface    | Charcoal       | `#242424` | Cards, panels, and raised interface surfaces                    |
| Text       | Warm off-white | `#F4F0E8` | Headlines and primary body text                                 |
| Muted text | Neutral gray   | `#A3A3A3` | Metadata, secondary copy, and supporting labels                 |
| Accent     | Electric lime  | `#D8FF3E` | Highlights, active states, focus rings, and key calls to action |

Use lime with intent rather than as a large background field. Maintain readable contrast for every text size; do not use muted gray for essential information at small sizes.

## Typography

- **Display — Archivo:** Heavy, condensed, uppercase headlines. Use for the wordmark, campaign lines, and editorial section titles. Tight leading and tracking give headlines their bold, poster-like quality.
- **Interface and body — Inter:** Clear, compact text for navigation, paragraphs, buttons, and conversation content.
- **Utility — JetBrains Mono:** Small uppercase or label-style text for metadata, categories, timestamps, and eyebrow labels.

Keep the hierarchy obvious: oversized display headlines, calm readable body text, and small monospaced details. Avoid using display typography for long passages or setting body copy in all caps.

## Composition and imagery

- Give posters, stills, and people room to carry the visual story. Prefer cinematic artwork with a deliberate crop over decorative stock imagery.
- Treat the page like an editorial canvas: mix image scales, use generous negative space, and let selected elements overlap when the content supports it.
- Keep interface chrome quiet and aligned. Use charcoal surfaces sparingly to separate functional groups from the main background.
- Use image treatments consistently; gradients or texture can support missing artwork, but should not compete with supplied key art.
- On smaller screens, simplify layered compositions into a clear reading order. Preserve the headline, artwork, and action without relying on precise desktop positioning.

## Interaction and motion

- Lime identifies the current or actionable state: links on hover, active navigation, focus indicators, and primary actions.
- Keep transitions purposeful and brief. Reveal and slide motion should support discovery and orientation, not delay access to content.
- Respect reduced-motion preferences. No essential information or state change should depend on animation.
- Make interactive elements visibly interactive and provide a clear keyboard focus treatment.

## Voice and writing

Write like a thoughtful friend who knows film, not a review aggregator or an automated recommendation engine.

- **Specific:** Name the feeling, theme, or reason a title is worth discussing.
- **Human:** Center the people, perspectives, and conversations around what they watch.
- **Confident, not gatekeeping:** Have a point of view while welcoming different tastes.
- **Concise:** Prefer active language, short labels, and conversational calls to action.

Use sentence case for interface copy. Reserve uppercase for the wordmark, display headlines, and compact labels. Avoid algorithmic promises, inflated superlatives, and insider language that excludes newcomers.

## Brand in one glance

**Do:** dark editorial canvas, vivid film artwork, oversized condensed headlines, warm readable text, precise lime accents, human recommendations.  
**Avoid:** rainbow palettes, lime everywhere, generic streaming-service gloss, dense dashboards, decorative motion, and copy that treats people as engagement metrics.

## Existing implementation tokens

The current interface defines these colors in `tailwind.config.js` and `src/app/globals.css`, and loads Archivo, Inter, and JetBrains Mono in `src/app/layout.tsx`. Keep those values aligned if the design tokens change.
