# CampusGuide

CampusGuide is an EdTech platform helping students discover, compare, and select colleges, courses, and entrance exams, initially focusing on Delhi NCR.

## Monorepo Architecture

```text
CampusGuide/
├── apps/
│   ├── admin/      # CampusGuide Admin Panel (Next.js App Router + TypeScript + Supabase)
│   └── web/        # Reserved for future public-facing CampusGuide website
├── packages/
│   └── shared/     # Shared TypeScript types, Zod schemas, constants, and utilities
├── public/         # Shared static assets
├── scripts/        # Maintenance and database utility scripts
├── supabase/       # Migrations, RLS policies, and seed data
├── docs/           # Architecture & module documentation
├── .env
├── .env.example
├── .gitignore
├── eslint.config.mjs
├── package.json
├── tsconfig.json
└── README.md
```

## Quick Start (Admin Panel)

1. Configure `.env` / `apps/admin/.env.local` with your Supabase project credentials.
2. Apply the SQL migrations in `supabase/migrations/` and `supabase/seed.sql` to your Supabase project.
3. Run from the repository root:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000/admin/login`.
