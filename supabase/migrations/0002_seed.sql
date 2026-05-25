-- Seed: Curriculum requirements
-- Matches lib/seed/requirements.ts exactly

INSERT INTO requirements (id, level, track, category, title, description, source_url, proof_type, acceptance_criteria, target_count, display_order) VALUES

-- ============== LEVEL 1 ==============

-- Anthropic Academy (7)
('l1-aa-claude-101', 1, 'learn', 'anthropic_academy', 'Claude 101', 'Foundational Anthropic Academy course on Claude.', NULL, 'certificate', 'Completion certificate or screenshot uploaded.', NULL, 1),
('l1-aa-claude-code-101', 1, 'learn', 'anthropic_academy', 'Claude Code 101', 'Introduction to Claude Code, the terminal coding agent.', NULL, 'certificate', 'Completion certificate or screenshot uploaded.', NULL, 2),
('l1-aa-cowork-intro', 1, 'learn', 'anthropic_academy', 'Introduction to Claude Cowork', 'Intro to Cowork, the desktop automation tool.', NULL, 'certificate', 'Completion certificate or screenshot uploaded.', NULL, 3),
('l1-aa-claude-code-action', 1, 'learn', 'anthropic_academy', 'Claude Code in Action', 'Practical Claude Code course.', NULL, 'certificate', 'Completion certificate or screenshot uploaded.', NULL, 4),
('l1-aa-ai-fluency', 1, 'learn', 'anthropic_academy', 'AI Fluency: Framework & Foundations', 'Foundational AI literacy course.', NULL, 'certificate', 'Completion certificate or screenshot uploaded.', NULL, 5),
('l1-aa-claude-api', 1, 'learn', 'anthropic_academy', 'Building with the Claude API', 'How to use the Claude API.', NULL, 'certificate', 'Completion certificate or screenshot uploaded.', NULL, 6),
('l1-aa-mcp-intro', 1, 'learn', 'anthropic_academy', 'Introduction to Model Context Protocol', 'MCP fundamentals.', NULL, 'certificate', 'Completion certificate or screenshot uploaded.', NULL, 7),

-- LangChain
('l1-lc-quickstart', 1, 'learn', 'langchain', 'LangChain Quickstart Collection', 'Complete the entire LangChain Quickstart collection.', NULL, 'certificate', 'Proof of completion for every course in the Quickstart collection.', NULL, 10),

-- Prompt library
('l1-pl-summarization', 1, 'build', 'prompt_library', '5 summarization prompts', 'Five summarization prompts, each with at least one iteration and notes on what improved.', NULL, 'count', 'Five rows in the prompts table with category=summarization, each with at least one iteration.', 5, 20),
('l1-pl-extraction', 1, 'build', 'prompt_library', '5 data extraction prompts', 'Five data extraction prompts with iterations.', NULL, 'count', 'Five rows in the prompts table with category=data_extraction, each with at least one iteration.', 5, 21),
('l1-pl-code', 1, 'build', 'prompt_library', '5 code generation prompts', 'Five code generation prompts with iterations.', NULL, 'count', 'Five rows in the prompts table with category=code_generation, each with at least one iteration.', 5, 22),
('l1-pl-classification', 1, 'build', 'prompt_library', '5 classification/analysis prompts', 'Five classification or analysis prompts with iterations.', NULL, 'count', 'Five rows in the prompts table with category=classification, each with at least one iteration.', 5, 23),

-- Projects 1-3
('l1-proj-1', 1, 'build', 'projects', 'Project 1 — Vercel + Supabase', 'Live Vercel + Supabase app with auth, 2+ tables, full CRUD, Git repo, and README.', NULL, 'url', 'Live URL, GitHub URL, README link.', NULL, 30),
('l1-proj-2', 1, 'build', 'projects', 'Project 2 — Vercel + Supabase', 'Second Vercel + Supabase app meeting the same criteria.', NULL, 'url', 'Live URL, GitHub URL, README link.', NULL, 31),
('l1-proj-3', 1, 'build', 'projects', 'Project 3 — Vercel + Supabase', 'Third Vercel + Supabase app meeting the same criteria.', NULL, 'url', 'Live URL, GitHub URL, README link.', NULL, 32),

-- Dev env + tooling
('l1-dev-env', 1, 'operate', 'dev_env', 'Local dev environment set up', 'Local development environment fully configured.', NULL, 'narrative', 'Brief description of what was installed and configured.', NULL, 40),
('l1-dev-env-doc', 1, 'operate', 'docs', 'Dev environment setup guide', 'A setup guide for the next intern.', NULL, 'url', 'Link to the Notion doc.', NULL, 41),
('l1-open-claw-aware', 1, 'operate', 'agents', 'Understand Open Claw and Hermes', 'Know what Open Claw and Hermes are and what they are used for.', NULL, 'narrative', 'Short writeup of each tool and its purpose.', NULL, 42),

-- In-house software
('l1-notion-onboard', 1, 'operate', 'tooling', 'Notion onboarding complete', 'Navigation, shortcuts, databases, views, page creation.', NULL, 'narrative', 'Self-report confirmation.', NULL, 50),
('l1-linear-onboard', 1, 'operate', 'tooling', 'Linear onboarding complete', 'Issues, workflows, labels, cycles.', NULL, 'narrative', 'Self-report confirmation.', NULL, 51),
('l1-docs-3', 1, 'operate', 'docs', '3 internal Notion docs', 'Three internal documentation contributions in Notion.', NULL, 'count', 'Three rows in internal_docs table.', 3, 52),
('l1-workflow-doc', 1, 'operate', 'docs', 'Linear-to-deployment workflow doc', 'Doc showing how a task moves from Linear ticket to deployed code.', NULL, 'url', 'Link to the Notion doc.', NULL, 53),

-- Audit shadows
('l1-shadow-1', 1, 'deliver', 'audits_shadow', 'Audit shadow 1', 'Shadow a senior engineer-led audit and write a structured summary.', NULL, 'narrative', 'Top 3 findings, 1 recommendation, brief summary.', NULL, 60),
('l1-shadow-2', 1, 'deliver', 'audits_shadow', 'Audit shadow 2', 'Shadow a senior engineer-led audit and write a structured summary.', NULL, 'narrative', 'Top 3 findings, 1 recommendation, brief summary.', NULL, 61),
('l1-shadow-3', 1, 'deliver', 'audits_shadow', 'Audit shadow 3', 'Shadow a senior engineer-led audit and write a structured summary.', NULL, 'narrative', 'Top 3 findings, 1 recommendation, brief summary.', NULL, 62),

-- Presentation
('l1-presentation', 1, 'deliver', 'presentation', 'Level 1 final presentation', '30-60 minute presentation to leadership covering all Level 1 work.', NULL, 'narrative', 'Delivered; positive feedback from leadership.', NULL, 99),

-- ============== LEVEL 2 ==============

-- Anthropic Academy (6)
('l2-aa-fluency-smb', 2, 'learn', 'anthropic_academy', 'AI Fluency for Small Businesses', 'AI literacy applied to SMB context.', NULL, 'certificate', 'Completion certificate or screenshot.', NULL, 1),
('l2-aa-cap-limits', 2, 'learn', 'anthropic_academy', 'AI Capabilities and Limitations', 'What AI can and cannot do.', NULL, 'certificate', 'Completion certificate or screenshot.', NULL, 2),
('l2-aa-agent-skills', 2, 'learn', 'anthropic_academy', 'Introduction to Agent Skills', 'Intro to agent skills.', NULL, 'certificate', 'Completion certificate or screenshot.', NULL, 3),
('l2-aa-mcp-advanced', 2, 'learn', 'anthropic_academy', 'Model Context Protocol: Advanced Topics', 'Advanced MCP.', NULL, 'certificate', 'Completion certificate or screenshot.', NULL, 4),
('l2-aa-bedrock', 2, 'learn', 'anthropic_academy', 'Claude with Amazon Bedrock', 'Running Claude via AWS Bedrock.', NULL, 'certificate', 'Completion certificate or screenshot.', NULL, 5),
('l2-aa-vertex', 2, 'learn', 'anthropic_academy', 'Claude with Google Cloud''s Vertex AI', 'Running Claude via GCP Vertex AI.', NULL, 'certificate', 'Completion certificate or screenshot.', NULL, 6),

-- LangChain Foundation
('l2-lc-foundation', 2, 'learn', 'langchain', 'LangChain Foundation Collection', 'Complete the full LangChain Foundation collection.', NULL, 'certificate', 'Proof of completion for every course in the Foundation collection.', NULL, 10),

-- Prompt chains
('l2-chain-1', 2, 'build', 'prompt_chains', 'Prompt chain 1', 'A documented prompt chain solving a real business problem.', NULL, 'url', 'Architecture, cost analysis, model selection rationale, working demo.', NULL, 20),
('l2-chain-2', 2, 'build', 'prompt_chains', 'Prompt chain 2', 'Second documented prompt chain.', NULL, 'url', 'Architecture, cost analysis, model selection rationale, working demo.', NULL, 21),
('l2-chain-3', 2, 'build', 'prompt_chains', 'Prompt chain 3', 'Third documented prompt chain.', NULL, 'url', 'Architecture, cost analysis, model selection rationale, working demo.', NULL, 22),

-- Projects 4-5
('l2-proj-4', 2, 'build', 'projects', 'Project 4 — Vercel + Supabase w/ RLS', 'Live app: RLS, 3+ tables, 1+ API integration.', NULL, 'url', 'Live URL, GitHub URL, README. RLS documented.', NULL, 30),
('l2-proj-5', 2, 'build', 'projects', 'Project 5 — Vercel + Supabase w/ RLS', 'Live app, same criteria. At least one of Projects 4 or 5 must be client-facing or an internal team tool.', NULL, 'url', 'Live URL, GitHub URL, README. At least one of L2 projects is client-facing or internal team tool.', NULL, 31),

-- AWS Intro
('l2-aws-s3-intro', 2, 'learn', 'aws', 'AWS S3 intro training', 'Upload, permissions, bucket policies, lifecycle rules.', NULL, 'certificate', 'Completion proof.', NULL, 40),
('l2-aws-ec2-intro', 2, 'learn', 'aws', 'AWS EC2 intro training', 'Launch instance, SSH in, configure security groups.', NULL, 'certificate', 'Completion proof.', NULL, 41),
('l2-aws-s3-bucket', 2, 'build', 'aws', 'S3 bucket configured with proper permissions', 'A working S3 bucket set up with documented permissions.', NULL, 'narrative', 'Bucket name, permissions, screenshot.', NULL, 42),
('l2-aws-ec2-launched', 2, 'build', 'aws', 'EC2 instance launched and SSH-accessed', 'An EC2 instance launched and SSH connection verified.', NULL, 'narrative', 'Instance ID, screenshot of SSH session.', NULL, 43),

-- Open Claw
('l2-oc-setup', 2, 'operate', 'agents', 'Open Claw configured for daily use', 'Open Claw or equivalent autonomous agent set up.', NULL, 'narrative', 'Configuration documented.', NULL, 50),
('l2-oc-prs', 2, 'operate', 'agents', '20 Open Claw PRs merged', 'Generate 20 PRs using Open Claw over the course of this level. All PRs go through code review.', NULL, 'count', '20 rows in open_claw_prs with merged_at set.', 20, 51),
('l2-oc-doc', 2, 'operate', 'docs', 'Open Claw capabilities doc', 'Doc covering agent config, strengths, weaknesses, tips for the team.', NULL, 'url', 'Link to the Notion doc.', NULL, 52),

-- Project management
('l2-sprints', 2, 'operate', 'project_mgmt', '3 consecutive Linear sprints managed', 'Three consecutive sprints planned, executed, and closed independently.', NULL, 'narrative', 'Sprint links / screenshots.', NULL, 60),
('l2-github-workflow', 2, 'operate', 'project_mgmt', 'Clean GitHub workflow', 'Proper branching, PRs, commit messages, contribution history.', NULL, 'url', 'Link to GitHub profile.', NULL, 61),
('l2-notion-power', 2, 'operate', 'project_mgmt', 'Notion power user proficiency', 'Demonstrate keyboard shortcuts, databases, views, relations, rollups.', NULL, 'narrative', 'Self-report or screen-recording.', NULL, 62),

-- Audits
('l2-coled-1', 2, 'deliver', 'audits_coled', 'Co-led audit 1', 'Co-lead an audit with a senior engineer.', NULL, 'narrative', 'Audit row in audits table with type=co_led.', NULL, 70),
('l2-coled-2', 2, 'deliver', 'audits_coled', 'Co-led audit 2', 'Second co-led audit.', NULL, 'narrative', 'Audit row in audits table with type=co_led.', NULL, 71),
('l2-coled-report', 2, 'deliver', 'audits_coled', 'Full audit report (co-led)', 'Write the full report for one of the co-led audits and have it reviewed.', NULL, 'url', 'Link to the report; reviewer feedback in notes.', NULL, 72),

-- Presentation
('l2-presentation', 2, 'deliver', 'presentation', 'Level 2 final presentation', '30-60 minute presentation to leadership.', NULL, 'narrative', 'Delivered; positive feedback from leadership.', NULL, 99),

-- ============== LEVEL 3 ==============

-- NVIDIA DLI (6)
('l3-nv-genai', 3, 'learn', 'nvidia', 'Generative AI Explained', 'NVIDIA DLI required course.', NULL, 'certificate', 'Completion proof.', NULL, 1),
('l3-nv-rag-agents', 3, 'learn', 'nvidia', 'Building RAG Agents with LLMs', 'NVIDIA DLI required course.', NULL, 'certificate', 'Completion proof.', NULL, 2),
('l3-nv-augment-rag', 3, 'learn', 'nvidia', 'Augment Your LLM Using RAG', 'NVIDIA DLI required course.', NULL, 'certificate', 'Completion proof.', NULL, 3),
('l3-nv-agentic', 3, 'learn', 'nvidia', 'Agentic AI Explained', 'NVIDIA DLI required course.', NULL, 'certificate', 'Completion proof.', NULL, 4),
('l3-nv-elective-1', 3, 'learn', 'nvidia', 'NVIDIA Elective 1', 'Self-selected elective from NVIDIA DLI.', NULL, 'certificate', 'Completion proof + written rationale.', NULL, 5),
('l3-nv-elective-2', 3, 'learn', 'nvidia', 'NVIDIA Elective 2', 'Self-selected elective from NVIDIA DLI.', NULL, 'certificate', 'Completion proof + written rationale.', NULL, 6),

-- AWS Skill Builder (9)
('l3-aws-card-clash', 3, 'learn', 'aws', 'AWS Card Clash: Architecture Design Game', 'AWS Skill Builder course.', NULL, 'certificate', 'Completion proof.', NULL, 10),
('l3-aws-bedrock-sim', 3, 'learn', 'aws', 'AWS SimuLearn: Explore Amazon Bedrock Playgrounds', 'AWS Skill Builder course.', NULL, 'certificate', 'Completion proof.', NULL, 11),
('l3-aws-orchestration', 3, 'learn', 'aws', 'How Orchestration Works with AI Agents', 'AWS Skill Builder course.', NULL, 'certificate', 'Completion proof.', NULL, 12),
('l3-aws-power-hour', 3, 'learn', 'aws', 'AWS AI Practitioner Power Hour', 'AWS Skill Builder course.', NULL, 'certificate', 'Completion proof.', NULL, 13),
('l3-aws-ec2-intro', 3, 'learn', 'aws', 'Introduction to Amazon EC2', 'AWS Skill Builder course.', NULL, 'certificate', 'Completion proof.', NULL, 14),
('l3-aws-ec2-build', 3, 'learn', 'aws', 'Build with Amazon EC2', 'AWS Skill Builder course.', NULL, 'certificate', 'Completion proof.', NULL, 15),
('l3-aws-s3-start', 3, 'learn', 'aws', 'Amazon S3 Getting Started', 'AWS Skill Builder course.', NULL, 'certificate', 'Completion proof.', NULL, 16),
('l3-aws-s3-intro', 3, 'learn', 'aws', 'Introduction to Amazon S3', 'AWS Skill Builder course.', NULL, 'certificate', 'Completion proof.', NULL, 17),
('l3-aws-s3-files', 3, 'learn', 'aws', 'Amazon S3 Files: Native File System Access', 'AWS Skill Builder course.', NULL, 'certificate', 'Completion proof.', NULL, 18),

-- LangChain Project
('l3-lc-project', 3, 'learn', 'langchain', 'LangChain Project Collection', 'Complete the full LangChain Project collection.', NULL, 'certificate', 'Proof of completion for every course in the Project collection.', NULL, 20),

-- AI features
('l3-rag-pipeline', 3, 'build', 'ai_features', 'Working RAG pipeline', 'Real data, embeddings, vector DB, chunking, retrieval + generation.', NULL, 'url', 'Architecture documentation + demo link.', NULL, 30),
('l3-ai-feature-shipped', 3, 'build', 'ai_features', '1 AI-powered feature shipped', 'Claude API or OpenAI API integrated into a live product.', NULL, 'url', 'Live URL where the feature is in use.', NULL, 31),
('l3-eval-method', 3, 'build', 'ai_features', 'Evaluation methodology documented', 'How prompt/output quality is measured systematically.', NULL, 'url', 'Link to documentation.', NULL, 32),

-- Projects 6-8
('l3-proj-6', 3, 'build', 'projects', 'Project 6 — Level 3 criteria', 'Live project meeting all Level 3 criteria.', NULL, 'url', 'Live URL, GitHub URL, README, architecture doc.', NULL, 40),
('l3-proj-7', 3, 'build', 'projects', 'Project 7 — Level 3 criteria', 'Live project meeting all Level 3 criteria.', NULL, 'url', 'Live URL, GitHub URL, README, architecture doc.', NULL, 41),
('l3-proj-8', 3, 'build', 'projects', 'Project 8 — Level 3 criteria', 'Live project meeting all Level 3 criteria. Across projects 6-8: at least 2 client deliverables or internal tools; at least 1 includes AI feature; at least 1 involves AWS infrastructure.', NULL, 'url', 'Live URL, GitHub URL, README, architecture doc.', NULL, 42),

-- Sales
('l3-leads-5', 3, 'deliver', 'sales', '5 audit leads sourced independently', 'Five leads sourced via cold outreach, LinkedIn, networking, or referrals.', NULL, 'count', 'Five rows in the leads table.', 5, 50),
('l3-comm-log', 3, 'deliver', 'sales', 'Client communication log', 'Every interaction documented (emails, calls, scheduling, follow-ups).', NULL, 'narrative', 'Lead interactions actively logged.', NULL, 51),
('l3-discovery-call', 3, 'deliver', 'sales', 'Run discovery calls', 'Ability to identify pain points, qualify prospects, position an audit as the solution.', NULL, 'narrative', 'Self-report + linked lead notes.', NULL, 52),

-- Solo audits
('l3-solo-1', 3, 'deliver', 'audits_solo', 'Solo audit 1', 'Run a full audit solo, leadership reviews report before client delivery.', NULL, 'url', 'Audit row in audits table with type=solo. Report link.', NULL, 60),
('l3-solo-2', 3, 'deliver', 'audits_solo', 'Solo audit 2', 'Run a full audit solo.', NULL, 'url', 'Audit row in audits table with type=solo. Report link.', NULL, 61),
('l3-solo-3', 3, 'deliver', 'audits_solo', 'Solo audit 3', 'Run a full audit solo.', NULL, 'url', 'Audit row in audits table with type=solo. Report link.', NULL, 62),
('l3-solo-4', 3, 'deliver', 'audits_solo', 'Solo audit 4', 'Run a full audit solo.', NULL, 'url', 'Audit row in audits table with type=solo. Report link.', NULL, 63),
('l3-solo-5', 3, 'deliver', 'audits_solo', 'Solo audit 5 (self-sourced)', 'Self-sourced solo audit.', NULL, 'url', 'Audit row with type=solo, is_self_sourced=true.', NULL, 64),
('l3-solo-6', 3, 'deliver', 'audits_solo', 'Solo audit 6 (self-sourced)', 'Self-sourced solo audit.', NULL, 'url', 'Audit row with type=solo, is_self_sourced=true.', NULL, 65),
('l3-solo-7', 3, 'deliver', 'audits_solo', 'Solo audit 7 (self-sourced)', 'Self-sourced solo audit.', NULL, 'url', 'Audit row with type=solo, is_self_sourced=true.', NULL, 66),
('l3-solo-8', 3, 'deliver', 'audits_solo', 'Solo audit 8 (self-sourced)', 'Self-sourced solo audit.', NULL, 'url', 'Audit row with type=solo, is_self_sourced=true.', NULL, 67),
('l3-solo-9', 3, 'deliver', 'audits_solo', 'Solo audit 9 (self-sourced)', 'Self-sourced solo audit.', NULL, 'url', 'Audit row with type=solo, is_self_sourced=true.', NULL, 68),
('l3-solo-10', 3, 'deliver', 'audits_solo', 'Solo audit 10 (self-sourced)', 'Self-sourced solo audit — 10 total, 5+ self-sourced.', NULL, 'url', 'Audit row with type=solo, is_self_sourced=true. Total: 10 solo, 5+ self-sourced.', NULL, 69),

-- Presentation
('l3-presentation', 3, 'deliver', 'presentation', 'Level 3 final presentation', '30-60 minute presentation to leadership.', NULL, 'narrative', 'Delivered; positive feedback from leadership.', NULL, 99)

ON CONFLICT (id) DO UPDATE SET
  level = EXCLUDED.level,
  track = EXCLUDED.track,
  category = EXCLUDED.category,
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  source_url = EXCLUDED.source_url,
  proof_type = EXCLUDED.proof_type,
  acceptance_criteria = EXCLUDED.acceptance_criteria,
  target_count = EXCLUDED.target_count,
  display_order = EXCLUDED.display_order;
