# Progress Hub

Internal tool for the David AI engineering program. Tracks curriculum progress from AI Intern through Junior AI Engineer across four tracks: Learn, Build, Deliver, Operate.

## Stack

- **Framework**: Next.js 16 (App Router, React 19)
- **Database**: Supabase (Postgres + Auth + Storage)
- **AI**: Anthropic Claude (audit summaries, presentation outlines, prompt suggestions)
- **Styling**: Tailwind CSS 4, shadcn/ui
- **Deploy**: Vercel

## Setup

### 1. Clone and install

```bash
git clone git@github.com:waylanabbott/ai-engineer-hub.git
cd ai-engineer-hub
npm install
```

### 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. In the SQL Editor, run the migration files in order:
   ```
   supabase/migrations/0001_init.sql
   supabase/migrations/0002_seed.sql
   supabase/migrations/0003_discovery_seed.sql
   supabase/migrations/0004_admin_role.sql
   supabase/migrations/0005_fix_admin_rls.sql
   supabase/migrations/0006_avatar_url.sql
   supabase/migrations/0007_certificate_urls.sql
   supabase/migrations/0008_fix_admin_email_check.sql
   supabase/migrations/0009_admin_update_profiles.sql
   ```
3. Create two storage buckets: `proof-uploads` (public) and `avatars` (public)

### 3. Configure environment

Copy `.env.local.example` to `.env.local` and fill in the values:

```bash
cp .env.local.example .env.local
```

See `.env.local.example` for descriptions of each variable.

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Your Supabase project URL (Settings > API) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anon/public key (Settings > API) |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Supabase service role key — server-side only, never expose to client |
| `ANTHROPIC_API_KEY` | Yes | Anthropic API key for Claude AI features |
| `AWS_REGION` | No | S3 region, defaults to `us-east-1` |
| `AWS_ACCESS_KEY_ID` | For uploads | AWS access key for S3 file uploads |
| `AWS_SECRET_ACCESS_KEY` | For uploads | AWS secret key for S3 file uploads |
| `S3_BUCKET_NAME` | For uploads | S3 bucket name, defaults to `ai-engineer-hub-uploads` |
| `NEXT_PUBLIC_SITE_URL` | No | Public URL of the app, defaults to `http://localhost:3000` |

## Project Structure

```
src/
  app/
    (app)/          # Authenticated app pages (dashboard, curriculum, etc.)
    (auth)/         # Login and auth callback
    api/ai/         # Claude-powered API routes
    api/upload/     # File upload endpoints
  components/
    ui/             # shadcn/ui primitives
    shared/         # App-wide components (sidebar, badges)
    dashboard/      # Dashboard widgets
    curriculum/     # Curriculum-specific components
    admin/          # Admin panel components
  lib/
    actions/        # Server actions (curriculum, admin, etc.)
    supabase/       # Supabase client setup
supabase/
  migrations/       # SQL migration files (run in order)
```

## Admin Access

Users with `@getdavid.ai` email addresses or `role = 'admin'` in the `profiles` table get access to the admin panel (team overview, submission review, requirement management).
