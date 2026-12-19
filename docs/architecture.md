# CampusGuide Architecture

## Overview
CampusGuide uses a **modular monolithic architecture** within a single root repository:

- `apps/admin/`: Independent Next.js App Router application for internal administrators, content managers, counsellors, and editors.
- `apps/web/`: Reserved for the future public-facing CampusGuide website.
- `packages/shared/`: Shared TypeScript types, Zod validation schemas, constants, and utility functions.
- `supabase/`: PostgreSQL migrations, Row Level Security (RLS) policies, storage bucket definitions, and seed data.

## Supabase Integration
- `apps/admin/src/lib/supabase/client.ts`: Browser client (`@supabase/ssr`).
- `apps/admin/src/lib/supabase/server.ts`: Server Component & Route Handler SSR client.
- `apps/admin/src/lib/supabase/admin.ts`: Privileged server-only client (`server-only` + `SUPABASE_SERVICE_ROLE_KEY`).

## Security Model
1. **Middleware** (`apps/admin/src/middleware.ts`) refreshes Supabase sessions and redirects unauthenticated requests to `/admin/login`.
2. **Server Guards** (`requireAdmin` / `requireAdminApi`) verify that the authenticated Supabase user has an active record in `admin_profiles` and holds the required `admin_permissions` slug.
3. **Database RLS** (`20261210000002_rls_and_storage.sql`) enforces `is_active_admin()` and `has_admin_permission(...)` directly inside PostgreSQL.
