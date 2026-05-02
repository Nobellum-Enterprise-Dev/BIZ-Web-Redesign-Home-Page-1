# Black Innovation Zone — BIZ Web Summit Site

## Overview
A full-stack web application for the Black Innovation Zone (BIZ) organization, built with React + TypeScript frontend and Express + PostgreSQL backend.

## Architecture

### Frontend
- **Framework**: React 18 + TypeScript + Vite
- **Routing**: `wouter`
- **State/Data**: `@tanstack/react-query` (TanStack Query v5)
- **UI**: shadcn/ui + Tailwind CSS
- **Animations**: `framer-motion`

### Backend
- **Server**: Express 5
- **Database**: PostgreSQL via Drizzle ORM
- **Auth**: Cookie-based sessions (HttpOnly) with bcrypt password hashing
- **File uploads**: multer (images stored in `public/uploads/`)

## Monorepo

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod, `drizzle-zod`
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `npm run dev` — run dev server (Start application workflow)

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Artifacts

### `artifacts/biz-website` — BIZ Public Website (preview path: `/`)
The Black Innovation Zone public marketing site. Dark minimal theme (black/zinc only). Poppins + Inter fonts.

**Pages:**
- `/` — Home: hero animation, introduction, partner marquee, What is BIZ, Services, CTA, Partnership cards, Web Summit signup, footer
- `/about` — About: hero, stats (500+, 50+, 20+, $2M+), Mission/Vision/Values sections, team org cards, partner marquee, footer
- `/gallery` — Gallery: masonry grid with lightbox, 12 photos
- `/admin` — Admin portal (password-protected)
- `/admin/setup` — One-time admin account setup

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

## Admin Portal
The admin portal at `/admin` is a password-protected dashboard with three tabs:
1. **Web Editor** — Live iframe preview of homepage with inline editing overlay
2. **Gallery** — Drag-and-drop image upload manager
3. **Content** — Structured form-based content editor for all sections

Default admin credentials are created via `/admin/setup` (one-time use).

## Database Schema
- `users` — Application users (legacy)
- `admin_users` — Admin portal users (username + bcrypt password_hash)
- `admin_sessions` — Session tokens with expiry
- `site_content` — Content sections with `draft` and `published` JSONB columns
- `gallery_images` — Uploaded gallery images with metadata

## Content Sections
All homepage sections read content from the database via `/api/content/:sectionKey`:
- `introduction` — Hero intro section
- `partnersShowcase` — What is BIZ section
- `servicesOverview` — What we do section
- `callToAction` — Web Summit CTA section
- `partnershipCall` — Partnership cards section
- `webSummitEvent` — Newsletter/event section
- `newsletter` — Footer section

Default content is seeded on first server startup. Changes are saved as drafts and published separately.

## Environment Variables
- `DATABASE_URL` — PostgreSQL connection string (auto-provisioned by Replit)

## Planned Features (not yet built)

- **BIZ Admin Portal** (`artifacts/biz-admin`) — Separate artifact at `/biz-admin/`
  - Gallery Manager (upload/manage photos)
  - Face Tagging system (face-api.js + DBSCAN + PostgreSQL)
  - Gallery AI chat widget (Anthropic Claude)
  - Content Manager

