#!/usr/bin/env bash
# AI Engineer Progress Hub — Discovery Script
#
# Gathers what you've already built (GitHub repos, PRs, Vercel projects, AWS
# infra) into ./discovery/ so Claude Code can pre-populate your hub's seed
# data and bulk-import flow.
#
# Usage:
#   chmod +x discover.sh
#   ./discover.sh                  # uses default GitHub user (waylanabbott)
#   ./discover.sh someotheruser    # override
#
# Required:
#   gh   — GitHub CLI (https://cli.github.com).  Run `gh auth login` first.
#   jq   — JSON processor.  brew install jq
#
# Optional (skipped gracefully if missing):
#   vercel — npm i -g vercel  &&  vercel login
#   aws    — brew install awscli  &&  aws configure

set -euo pipefail

GITHUB_USER="${1:-waylanabbott}"
OUT_DIR="./discovery"
mkdir -p "$OUT_DIR/readmes" "$OUT_DIR/stacks"

# ── Terminal helpers ────────────────────────────────────────────────────────
GREEN='\033[0;32m'; YELLOW='\033[1;33m'; RED='\033[0;31m'; BLUE='\033[0;34m'; NC='\033[0m'
ok()    { echo -e "${GREEN}✓${NC} $1"; }
skip()  { echo -e "${YELLOW}–${NC} $1 (skipped)"; }
fail()  { echo -e "${RED}✗${NC} $1"; }
header(){ echo -e "\n${BLUE}▸ $1${NC}"; }

has() { command -v "$1" >/dev/null 2>&1; }

echo "Discovery for GitHub user: $GITHUB_USER"
echo "Output:                    $OUT_DIR/"

# ── GitHub ──────────────────────────────────────────────────────────────────
header "GitHub"

if ! has gh;   then fail "gh CLI not installed — see https://cli.github.com"; exit 1; fi
if ! has jq;   then fail "jq not installed — run: brew install jq";           exit 1; fi
if ! gh auth status >/dev/null 2>&1; then fail "gh not authenticated — run: gh auth login"; exit 1; fi
ok "gh and jq ready"

# Repo metadata (incl. private if you're authed as the owner)
gh repo list "$GITHUB_USER" --limit 200 \
  --json name,description,url,homepageUrl,pushedAt,createdAt,primaryLanguage,isPrivate,isFork,isArchived,stargazerCount,repositoryTopics \
  > "$OUT_DIR/github-repos.json"
REPO_COUNT=$(jq 'length' "$OUT_DIR/github-repos.json")
ok "Saved $REPO_COUNT repos → github-repos.json"

# For each non-fork, non-archived repo: pull README + package.json (best effort)
README_COUNT=0
STACK_COUNT=0
while read -r repo; do
  if gh api "repos/$GITHUB_USER/$repo/readme" --jq '.content' 2>/dev/null \
     | base64 -d > "$OUT_DIR/readmes/$repo.md" 2>/dev/null; then
    README_COUNT=$((README_COUNT + 1))
  else
    rm -f "$OUT_DIR/readmes/$repo.md"
  fi

  if gh api "repos/$GITHUB_USER/$repo/contents/package.json" --jq '.content' 2>/dev/null \
     | base64 -d > "$OUT_DIR/stacks/$repo.package.json" 2>/dev/null; then
    STACK_COUNT=$((STACK_COUNT + 1))
  else
    rm -f "$OUT_DIR/stacks/$repo.package.json"
  fi
done < <(jq -r '.[] | select(.isFork == false and .isArchived == false) | .name' "$OUT_DIR/github-repos.json")
ok "Saved $README_COUNT READMEs → readmes/"
ok "Saved $STACK_COUNT package.json files → stacks/ (lets Claude Code detect Next.js, Supabase, etc.)"

# Merged PRs across all of GitHub (useful for Open Claw PR counting + general activity)
gh search prs --author="$GITHUB_USER" --merged --limit 200 \
  --json title,url,repository,createdAt,closedAt,body \
  > "$OUT_DIR/merged-prs.json"
PR_COUNT=$(jq 'length' "$OUT_DIR/merged-prs.json")
ok "Saved $PR_COUNT merged PRs → merged-prs.json"

# ── Vercel ──────────────────────────────────────────────────────────────────
header "Vercel"
if has vercel; then
  if vercel whoami >/dev/null 2>&1; then
    # CLI output format varies by version; capture verbatim and let Claude Code parse.
    vercel projects ls > "$OUT_DIR/vercel-projects.txt" 2>&1 || true
    ok "Saved Vercel projects → vercel-projects.txt"
  else
    skip "vercel CLI installed but not logged in — run: vercel login"
  fi
else
  skip "vercel CLI not installed (npm i -g vercel)"
fi

# ── AWS ─────────────────────────────────────────────────────────────────────
header "AWS"
if has aws; then
  if aws sts get-caller-identity >/dev/null 2>&1; then
    aws s3api list-buckets --query 'Buckets[].{Name:Name,Created:CreationDate}' --output json \
      > "$OUT_DIR/aws-s3-buckets.json" 2>/dev/null || true
    ok "Saved S3 buckets → aws-s3-buckets.json"

    aws ec2 describe-instances \
      --query 'Reservations[].Instances[].{Id:InstanceId,State:State.Name,Type:InstanceType,Launched:LaunchTime,Tags:Tags}' \
      --output json > "$OUT_DIR/aws-ec2-instances.json" 2>/dev/null || true
    ok "Saved EC2 instances → aws-ec2-instances.json"
  else
    skip "aws CLI installed but credentials not configured — run: aws configure"
  fi
else
  skip "aws CLI not installed (brew install awscli)"
fi

# ── Manual stub ─────────────────────────────────────────────────────────────
header "Manual"
if [[ ! -f "$OUT_DIR/manual.md" ]]; then
  cat > "$OUT_DIR/manual.md" <<'EOF'
# Manual discovery (stuff that has no API)

Fill in what you remember. Claude Code will read this when building the seed data.

## Completed courses
One per line. Format: `source:course_slug,YYYY-MM`
Example: `anthropic:claude-101,2024-09`

Sources: anthropic, langchain, nvidia, aws_skill_builder

```
# anthropic:claude-101,2024-09
# anthropic:claude-code-101,2024-09
# langchain:quickstart-collection,2024-10
# ...
```

## Audit shadows / co-led / solo audits you remember
Format: `type,client_or_label,YYYY-MM,one-line-top-finding`

```
# shadow,Acme Co,2024-10,Data pipeline lacked error monitoring
# co_led,Beta Corp,2024-11,RAG retrieval was returning stale results
# ...
```

## Internal Notion docs you've authored
Paste URLs, one per line. Add `# type=setup_guide` or similar on the next line if you want.

```
# https://www.notion.so/your-workspace/dev-env-setup-...
# # type=setup_guide
```

## Open Claw PR pattern
If your AI-generated PRs are distinguishable (commit prefix, bot author, label, etc.), describe it
so Claude Code can filter merged-prs.json correctly.

```
# pattern: PR titles start with "[claw]"
# or
# pattern: author is openclaw-bot[bot]
```
EOF
  ok "Created manual.md stub — fill it in before handoff to Claude Code"
else
  ok "manual.md already exists (left untouched)"
fi

# ── Summary ─────────────────────────────────────────────────────────────────
echo ""
echo "──────────────────────────────────────────────"
echo "Done. Contents of $OUT_DIR/:"
ls -1 "$OUT_DIR"
echo ""
echo "Next: open Claude Code in your hub project and say:"
cat <<'EOF'

  Read ./discovery/ first — github-repos.json, merged-prs.json,
  vercel-projects.txt, aws-*.json, manual.md, and the readmes/
  and stacks/ folders. Use it to pre-populate the seed migration
  and the Bulk Import page defaults. Then build per
  AI_Engineer_Progress_Hub_SPEC.md.

EOF
