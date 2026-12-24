# Ganachly OS

Production-oriented, modular, multi-page bakery ERP and business management platform for **Ganachly** (Faridabad, Haryana, India).

## Tech Stack
- **Frontend**: Next.js 15 (App Router), React 19, TypeScript (`strict: true`), Tailwind CSS v4, shadcn/ui-compatible components, Lucide icons, Recharts, React Hook Form, Zod
- **Arithmetic & Localization**: `decimal.js` (INR ₹ & inventory quantities), `Asia/Kolkata`, Indian FY (1 April – 31 March), Indian GST (Haryana `06` default)
- **Backend & Data**: Next.js Server Actions & Route Handlers, Supabase PostgreSQL (`ap-south-1`), Supabase Auth, Private Supabase Storage
- **AI Assistant (Phase 7)**: Google Gemini (`GEMINI_API_KEY`) — read-only, permission-aware, graceful fallback when unconfigured
- **Testing**: Vitest, React Testing Library, jsdom

## Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```
   *(On Windows PowerShell where script execution policy blocks `npm.ps1`, use `npm.cmd`.)*

2. **Configure environment variables**
   Copy `.env.example` to `.env.local` and fill in your Supabase URL, publishable key, and (when needed) server-only secrets:
   ```bash
   cp .env.example .env.local
   ```

3. **Run development server**
   ```bash
   npm run dev
   ```
   Visit `http://localhost:3000` (redirects to `/dashboard`).

4. **Verify quality gates**
   ```bash
   npm run typecheck
   npm run lint
   npm run test
   npm run build
   ```

## Environment Variables

| Variable | Scope | Purpose |
|---|---|---|
| `NEXT_PUBLIC_APP_URL` | Public | Canonical app URL (`http://localhost:3000` or `https://os.ganachly.in`) |
| `NEXT_PUBLIC_APP_NAME` | Public | Application title (`Ganachly OS`) |
| `NEXT_PUBLIC_DEFAULT_TIMEZONE` | Public | Display timezone (`Asia/Kolkata`) |
| `NEXT_PUBLIC_DEFAULT_CURRENCY` | Public | Currency code (`INR`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public | Supabase publishable key (`sb_publishable_...`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only | Admin user provisioning & server maintenance (Phase 2+) |
| `GEMINI_API_KEY` | Server only | Google Gemini API key for `/ai-assistant` (Phase 7) |
| `GEMINI_MODEL` | Server only | Gemini model ID (default: `gemini-2.5-flash`) |
| `LOG_LEVEL` | Server only | Structured log threshold (`debug` \| `info` \| `warn` \| `error`) |

## Documentation
- [Architecture](docs/architecture.md)
- [Route Map](docs/route-map.md)
- [Database ERD](docs/database-erd.md)
- [Module Dependencies](docs/module-dependencies.md)
- [Security Plan](docs/security-plan.md)
- [Implementation Checklist](docs/implementation-checklist.md)
- [Project Status](docs/project-status.md)

## Deployment & Recovery Overview
- **Hosting**: Vercel (`os.ganachly.in`) linked to a private GitHub repository.
- **Database**: Managed Supabase PostgreSQL (`ap-south-1`, Mumbai). Never apply untracked destructive migrations to production.
- **Backups**: Enable Supabase scheduled backups / PITR before production go-live and export periodic verified SQL snapshots. Full recovery runbook will be finalized in Phase 9.
