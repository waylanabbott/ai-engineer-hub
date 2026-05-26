-- Add Skilljar verification URLs to Anthropic Academy certificate submissions
UPDATE submissions
SET proof_url = v.url,
    proof_notes = v.notes
FROM (VALUES
  ('l1-aa-claude-101',       'https://verify.skilljar.com/c/vpttz3sc4mfh', 'Completed 2026-03-20. Anthropic Academy certificate. Certificate No: vpttz3sc4mfh'),
  ('l1-aa-claude-code-action','https://verify.skilljar.com/c/xo926yfkig8o', 'Completed 2026-03-20. Anthropic Academy certificate. Certificate No: xo926yfkig8o'),
  ('l1-aa-claude-api',       'https://verify.skilljar.com/c/4ir74ijmehgv', 'Completed 2026-03-20. Anthropic Academy certificate. Certificate No: 4ir74ijmehgv'),
  ('l1-aa-mcp-intro',        'https://verify.skilljar.com/c/uo7dtc23seie', 'Completed 2026-03-20. Anthropic Academy certificate. Certificate No: uo7dtc23seie'),
  ('l2-aa-agent-skills',     'https://verify.skilljar.com/c/t27bni2vzxwq', 'Completed 2026-03-20. Anthropic Academy certificate. Certificate No: t27bni2vzxwq')
) AS v(req_id, url, notes)
WHERE submissions.requirement_id = v.req_id
  AND submissions.is_current = true;
