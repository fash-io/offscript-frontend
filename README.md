# OFFSCRIPT.

OFFSCRIPT is a Next.js App Router application being migrated from the supplied HTML prototype.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Run `npm run build` for a production build and `npm run lint` for ESLint.

## Project structure

- `src/app/` contains App Router entry points for the landing page, film, television, series, season, episode, Explore, and Profile views. When logged in, the landing page opens the Explore experience.
- `src/components/home/` contains the landing-page composition and its sections.
- `src/components/layout/`, `media/`, `overlays/`, and `title/` contain reusable interface components grouped by responsibility.
- `src/lib/data/` contains local title, people, conversation, and genre fixtures.
- `src/lib/types/`, `constants/`, and `utils/` contain shared domain types, route builders, and helpers.
- `src/hooks/` contains browser-only motion, scroll, and toast behavior.
- `src/components/providers/` keeps prototype-only follows, title actions, and series progress shared across routes.

Tailwind CSS v3 is configured for utility styling and reusable component styles. The prototype’s custom CSS remains for its canvas positioning, typography, artwork treatments, responsive composition, and motion where utility classes would make those details harder to preserve.

Routes are local prototype views; they do not connect to authentication, a backend, or external data services beyond the Wikipedia/Wikimedia artwork and synopsis already used in the prototype. The television catalogue and conversations are local fixtures; follows, title actions, and reading progress are in-memory prototype state shared across routes. Two series in the source prototype are intentionally marked as invented placeholder content.
