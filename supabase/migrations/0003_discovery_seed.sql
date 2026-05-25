-- Discovery seed: pre-populate from ./discovery/ output
-- Run after user signs up: SELECT import_discovered_data('<your-user-uuid>');

create or replace function import_discovered_data(p_user_id uuid)
returns void as $$
begin

  -- ── Projects ───────────────────────────────────────────────────
  -- Three Vercel + Supabase apps → L1 project slots
  INSERT INTO projects (user_id, name, description, level_target, vercel_url, github_url, has_auth, has_ai_feature, is_client_facing)
  VALUES
    (p_user_id, 'PestDesk', 'AI receptionist SaaS for pest control companies', 1,
     'https://pestdesk.vercel.app', 'https://github.com/waylanabbott/pestdesk',
     false, true, true),
    (p_user_id, 'Dream Tales', 'Personalized AI bedtime story subscription service — nightly stories for kids via email', 1,
     'https://dream-tales-nu.vercel.app', 'https://github.com/waylanabbott/dream-tales',
     false, true, false),
    (p_user_id, 'Lexus', 'Lexus app — Next.js + Supabase', 1,
     'https://lexus-iota.vercel.app', 'https://github.com/waylanabbott/Lexus',
     false, false, false)
  ON CONFLICT DO NOTHING;

  -- Client-facing Vercel sites (not Supabase but real delivered work)
  INSERT INTO projects (user_id, name, description, level_target, vercel_url, github_url, is_client_facing)
  VALUES
    (p_user_id, 'Turnkey Building Solutions', 'Website rebuild on Next.js 16 + Tailwind v4', 2,
     'https://turnkey-site.vercel.app', 'https://github.com/waylanabbott/turnkey-site', true),
    (p_user_id, 'Abbott Pest Control', 'Static website for abbottpest.com', 2,
     'https://abbottpest.com', 'https://github.com/waylanabbott/abbott-pest-site', true),
    (p_user_id, 'Five Star Bath Solutions', 'Project Lazarus landing page', 2,
     'https://five-star-bath-landing.vercel.app', 'https://github.com/waylanabbott/five-star-bath-landing', true),
    (p_user_id, 'White Dove Cleaning', 'Professional cleaning services in Indianapolis', 2,
     'https://white-dove-cleaning.vercel.app', 'https://github.com/waylanabbott/white-dove-cleaning', true),
    (p_user_id, 'Adams Pest Site', 'Pest control company website', 2,
     'https://adams-pest-site.vercel.app', 'https://github.com/waylanabbott/adams-pest-site', true),
    (p_user_id, 'Father and Sons Masonry', 'Masonry company website', 2,
     'https://github.com/waylanabbott/Father-and-Sons-Masonry', 'https://github.com/waylanabbott/Father-and-Sons-Masonry', true),
    (p_user_id, 'Utah Ridge Clearing', 'Service company website — Next.js + Anthropic AI', 2,
     'https://utahridgeclearing.vercel.app', 'https://github.com/waylanabbott/utahridgeclearing', true),
    (p_user_id, 'InstaMed', 'Peptide sublingual strips e-commerce — Next.js + Anthropic AI', 2,
     'https://insta-med-pi.vercel.app', 'https://github.com/waylanabbott/InstaMed', true),
    (p_user_id, 'Business Website Skeleton', 'Config-driven Next.js 16 skeleton for local service businesses', 2,
     'https://business-website-skeleton.vercel.app', 'https://github.com/waylanabbott/business-website-skeleton', false)
  ON CONFLICT DO NOTHING;

  -- Notable non-Vercel projects
  INSERT INTO projects (user_id, name, description, level_target, github_url, has_ai_feature)
  VALUES
    (p_user_id, 'Piranha Audit Bot', 'Automated daily Amazon account audit bot — David AI × Piranha', 3,
     'https://github.com/waylanabbott/piranha-audit-bot', true),
    (p_user_id, 'AlbumVC', 'Automated deal sourcing engine for Album VC — monitors startup signals across Utah and Mountain West', 3,
     'https://github.com/waylanabbott/AlbumVC', true),
    (p_user_id, 'GhostCast', 'AI-directed faceless video production pipeline', 3,
     'https://github.com/waylanabbott/ghostcast', true),
    (p_user_id, 'SEO Agent', 'AI Engineer take-home project — SEO Agent', 3,
     'https://github.com/waylanabbott/AI-Engineer-Take-Home-Project-SEO-Agent', true)
  ON CONFLICT DO NOTHING;

  -- ── Submissions (mark requirements we can verify from discovery) ──

  -- Dev environment — clearly working
  INSERT INTO submissions (user_id, requirement_id, status, proof_notes, submitted_at)
  VALUES (p_user_id, 'l1-dev-env', 'approved',
    'gh CLI, jq, Node.js, Vercel CLI, Next.js all confirmed working via discovery script.',
    now())
  ON CONFLICT (user_id, requirement_id, is_current) DO NOTHING;

  -- L1 Projects 1-3 → pestdesk, dream-tales, Lexus
  INSERT INTO submissions (user_id, requirement_id, status, proof_url, proof_notes, submitted_at)
  VALUES
    (p_user_id, 'l1-proj-1', 'approved',
     'https://pestdesk.vercel.app',
     'PestDesk: Next.js + Supabase + Anthropic AI. Live on Vercel. GitHub: github.com/waylanabbott/pestdesk',
     now()),
    (p_user_id, 'l1-proj-2', 'approved',
     'https://dream-tales-nu.vercel.app',
     'Dream Tales: Next.js + Supabase + Anthropic + OpenAI. Live on Vercel. GitHub: github.com/waylanabbott/dream-tales',
     now()),
    (p_user_id, 'l1-proj-3', 'approved',
     'https://lexus-iota.vercel.app',
     'Lexus: Next.js + Supabase. Live on Vercel. GitHub: github.com/waylanabbott/Lexus',
     now())
  ON CONFLICT (user_id, requirement_id, is_current) DO NOTHING;

  -- GitHub workflow — 41 repos, active history
  INSERT INTO submissions (user_id, requirement_id, status, proof_url, proof_notes, submitted_at)
  VALUES (p_user_id, 'l2-github-workflow', 'approved',
    'https://github.com/waylanabbott',
    '41 repos, active commits, PRs, proper branching. Discovered via gh CLI.',
    now())
  ON CONFLICT (user_id, requirement_id, is_current) DO NOTHING;

  -- AI feature shipped (L3) — pestdesk and dream-tales both have Anthropic SDK live
  INSERT INTO submissions (user_id, requirement_id, status, proof_url, proof_notes, submitted_at)
  VALUES (p_user_id, 'l3-ai-feature-shipped', 'approved',
    'https://pestdesk.vercel.app',
    'PestDesk uses @anthropic-ai/sdk in production. Dream Tales uses both Anthropic and OpenAI SDKs.',
    now())
  ON CONFLICT (user_id, requirement_id, is_current) DO NOTHING;

end;
$$ language plpgsql security definer;
