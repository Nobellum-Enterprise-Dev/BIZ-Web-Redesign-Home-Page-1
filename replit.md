# Black Innovation Zone — BIZ Web Summit Site

## Overview
A full-stack web application for the Black Innovation Zone (BIZ) organization, built with React + TypeScript frontend and Express + PostgreSQL backend.

## Architecture

### Frontend
- **Framework**: React 18 + TypeScript + Vite
- **Routing**: `wouter`
- **State/Data**: `@tanstack/react-query` (TanStack Query v5)
- **UI**: shadcn/ui + Tailwind CSS v4
- **Animations**: `framer-motion`

### Backend
- **Server**: Express 5
- **Database**: PostgreSQL via Drizzle ORM
- **Auth**: Cookie-based sessions (HttpOnly) with bcrypt password hashing
- **File uploads**: multer (images stored in `public/uploads/` relative to api-server CWD)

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
- `pnpm run typecheck:libs` — build composite libs (run after schema changes)
- `pnpm --filter @workspace/db run push` — push DB schema (interactive, use SQL directly instead)
- DB schema changes: create tables via `executeSql` directly (drizzle-kit push is interactive)

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Artifacts

### `artifacts/biz-website` — BIZ Public Website (preview path: `/`)
The Black Innovation Zone public marketing site. Dark minimal theme (black/zinc only). Poppins + Inter fonts.

**Pages:**
- `/` — Home: hero animation, introduction, partner marquee, What is BIZ, Services, CTA, Partnership cards, Web Summit signup, footer
- `/about` — About: hero, stats, Mission/Vision/Values sections, team org cards, partner marquee, footer
- `/gallery` — Gallery: masonry grid with lightbox, 12 photos
- `/admin` — Admin portal (password-protected, 3 tabs: Web Editor, Gallery, Content)
- `/admin/setup` — One-time admin account setup

**Key files:**
- `src/App.tsx` — router (wouter with BASE_URL base)
- `src/pages/HomePage.tsx`, `AboutPage.tsx`, `GalleryPage.tsx`
- `src/pages/admin/` — AdminApp, AdminLogin, AdminSetup, AdminGallery, AdminContent, AdminWebEditor
- `src/pages/sections/` — 8 section components
- `src/index.css` — Tailwind v4 (uses `@theme` block, NOT hsl CSS vars) + Google Fonts

**Stack:** React + Vite + Tailwind v4 + framer-motion + wouter

---

### `artifacts/biz-admin` — BIZ Admin Portal (preview path: `/biz-admin/`)
A separate dedicated admin portal artifact with dark BIZ theme. Same admin UI as biz-website/admin but as a standalone app.

**Pages:**
- `/biz-admin/` — Login → AdminApp (Web Editor / Gallery / Content tabs)
- `/biz-admin/setup` — One-time admin account setup

**Key files:**
- `src/App.tsx` — router with AdminApp + AdminSetup routes
- `src/pages/admin/` — copied from biz-website (same admin pages)
- `src/index.css` — dark BIZ theme (black bg, zinc cards, white text)
- `public/back-innovation-zone-logo-png.png` — logo asset

**Stack:** React + Vite + Tailwind v4 + wouter

---

### `artifacts/api-server` — Shared API Backend (preview path: `/api`)
Express 5 + PostgreSQL backend shared by both frontend artifacts.

**Routes (all under `/api`):**
- `GET /healthz` — health check
- `GET /content/:sectionKey` — public content (no auth)
- `GET/PUT /admin/content/:sectionKey` — admin content CRUD
- `POST /admin/content/:sectionKey/publish` — publish section draft
- `POST /admin/publish-all` — publish all drafts
- `GET/POST /admin/gallery` — gallery images (POST requires multipart/form-data)
- `PATCH/DELETE /admin/gallery/:id` — edit/delete gallery image
- `GET /uploads/:filename` — serve uploaded images
- `POST /admin/setup` — create first admin account (one-time)
- `POST /admin/login` — login, sets `admin_session` cookie
- `POST /admin/logout` — logout
- `GET /admin/me` — current session info
- `GET /admin/setup-needed` — check if setup is required

**Key files:**
- `src/routes/biz.ts` — all BIZ routes
- `src/routes/health.ts` — health check
- `src/routes/index.ts` — route aggregator

---

### `artifacts/mockup-sandbox` — Design Mockup Sandbox (preview path: `/__mockup/`)
Isolated Vite server for UI prototyping and design exploration.

## Shared Libraries

- `lib/api-spec/` — OpenAPI 3.1 spec (`openapi.yaml`) + Orval codegen config
- `lib/api-client-react/` — Generated React Query hooks (from Orval)
- `lib/api-zod/` — Generated Zod validation schemas (from Orval)
- `lib/db/` — Drizzle ORM schema + PostgreSQL connection pool

## Database Schema (`lib/db/src/schema/biz.ts`)
- `admin_users` — Admin portal users (id UUID, username text UNIQUE, password_hash text)
- `admin_sessions` — Session tokens (id UUID, user_id, created_at, expires_at)
- `site_content` — Content sections (id text PK, draft JSONB, published JSONB)
- `gallery_images` — Uploaded images (id UUID, filename, alt, caption, sort_order, uploaded_at)
- `biz_users` — Legacy user table

## Content Sections
All homepage sections read content from `/api/content/:sectionKey`:
- `introduction`, `partnersShowcase`, `partnerLogos`, `servicesOverview`
- `callToAction`, `partnershipCall`, `webSummitEvent`, `newsletter`, `customBlocks`

Default content is seeded on first server startup. Changes are saved as drafts; published separately.

## Environment Variables
- `DATABASE_URL` — PostgreSQL connection string (auto-provisioned by Replit)
- `PORT` — Service port (set per-artifact by artifact.toml)
- `BASE_PATH` — URL base path (set per-artifact by artifact.toml)

## Design Constraints
- **Colors**: Black/zinc/white ONLY — no purple, no other brand colors
- **Fonts**: Poppins (headings/body) + Inter (UI elements) via Google Fonts
- **Theme**: Dark mode always on
- **Tailwind v4**: Use `@theme inline { --color-X: hsl(...) }` NOT hsl CSS var approach

## Admin Portal Flow
1. Visit `/admin/setup` (or `/biz-admin/setup`) to create first admin account
2. Login at `/admin` (or `/biz-admin/`)
3. Three tabs: Web Editor (live iframe with inline editing), Gallery (drag-and-drop upload), Content (form editor)
4. Save as draft, then Publish All to go live

## Post-Merge Setup
`scripts/post-merge.sh` runs `pnpm install` then `pnpm run typecheck:libs`.
Do NOT use `drizzle-kit push` in post-merge (it's interactive). Create DB tables via `executeSql` directly.
