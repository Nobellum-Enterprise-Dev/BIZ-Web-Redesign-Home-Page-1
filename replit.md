# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Artifacts

### `artifacts/biz-website` — BIZ Public Website (preview path: `/`)
The Black Innovation Zone public marketing site. Dark minimal theme (black/zinc only). Poppins + Inter fonts.

**Pages:**
- `/` — Home: hero animation, introduction, partner marquee, What is BIZ, Services, CTA, Partnership cards, Web Summit signup, footer
- `/about` — About: hero, stats (500+, 50+, 20+, $2M+), Mission/Vision/Values sections, team org cards, partner marquee, footer
- `/gallery` — Gallery: masonry grid with lightbox, 12 photos

**Key files:**
- `src/App.tsx` — router (wouter with BASE_URL base)
- `src/pages/HomePage.tsx`, `AboutPage.tsx`, `GalleryPage.tsx`
- `src/pages/sections/` — 8 section components
- `src/components/JoinWebSummitButton.tsx`
- `src/index.css` — Tailwind v4 + Google Fonts (Poppins/Inter) + marquee keyframes
- `public/figmaAssets/` — all brand images

**Stack:** React + Vite + Tailwind v4 + framer-motion + wouter

---

### `artifacts/api-server` — Shared API Backend (preview path: `/api`)
Express 5 + PostgreSQL backend. Currently only has a `/api/healthz` health check. Will be extended for admin portal features (gallery management, face recognition, AI chat).

### `artifacts/mockup-sandbox` — Design Mockup Sandbox (preview path: `/__mockup/`)
Isolated Vite server for UI prototyping and design exploration.

## Shared Libraries

- `lib/api-spec/` — OpenAPI 3.1 spec (`openapi.yaml`) + Orval codegen config
- `lib/api-client-react/` — Generated React Query hooks (from Orval)
- `lib/api-zod/` — Generated Zod validation schemas (from Orval)
- `lib/db/` — Drizzle ORM schema + PostgreSQL connection pool

## Design Constraints

- **Colors**: Black/zinc/white ONLY — no purple, no other brand colors
- **Fonts**: Poppins (headings/body) + Inter (UI elements) via Google Fonts
- **Theme**: Dark mode always on (no light mode toggle on public site)
- **Migration backup**: Original single-app files preserved at `.migration-backup/`

## Planned Features (not yet built)

- **BIZ Admin Portal** (`artifacts/biz-admin`) — Separate artifact at `/biz-admin/`
  - Gallery Manager (upload/manage photos)
  - Face Tagging system (face-api.js + DBSCAN + PostgreSQL)
  - Gallery AI chat widget (Anthropic Claude)
  - Content Manager
