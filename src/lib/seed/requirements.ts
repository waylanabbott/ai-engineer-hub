export type Requirement = {
  id: string;
  level: 1 | 2 | 3;
  track: 'learn' | 'build' | 'deliver' | 'operate';
  category: string;
  title: string;
  description: string;
  source_url: string | null;
  proof_type: 'certificate' | 'url' | 'document' | 'count' | 'narrative';
  acceptance_criteria: string;
  target_count?: number;
  parent_requirement_id?: string;
  display_order: number;
};

export const requirements: Requirement[] = [
  // ============== LEVEL 1 ==============

  // Anthropic Academy (7)
  { id: 'l1-aa-claude-101', level: 1, track: 'learn', category: 'anthropic_academy', title: 'Claude 101', description: 'Foundational Anthropic Academy course on Claude.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Completion certificate or screenshot uploaded.', display_order: 1 },
  { id: 'l1-aa-claude-code-101', level: 1, track: 'learn', category: 'anthropic_academy', title: 'Claude Code 101', description: 'Introduction to Claude Code, the terminal coding agent.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Completion certificate or screenshot uploaded.', display_order: 2 },
  { id: 'l1-aa-cowork-intro', level: 1, track: 'learn', category: 'anthropic_academy', title: 'Introduction to Claude Cowork', description: 'Intro to Cowork, the desktop automation tool.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Completion certificate or screenshot uploaded.', display_order: 3 },
  { id: 'l1-aa-claude-code-action', level: 1, track: 'learn', category: 'anthropic_academy', title: 'Claude Code in Action', description: 'Practical Claude Code course.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Completion certificate or screenshot uploaded.', display_order: 4 },
  { id: 'l1-aa-ai-fluency', level: 1, track: 'learn', category: 'anthropic_academy', title: 'AI Fluency: Framework & Foundations', description: 'Foundational AI literacy course.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Completion certificate or screenshot uploaded.', display_order: 5 },
  { id: 'l1-aa-claude-api', level: 1, track: 'learn', category: 'anthropic_academy', title: 'Building with the Claude API', description: 'How to use the Claude API.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Completion certificate or screenshot uploaded.', display_order: 6 },
  { id: 'l1-aa-mcp-intro', level: 1, track: 'learn', category: 'anthropic_academy', title: 'Introduction to Model Context Protocol', description: 'MCP fundamentals.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Completion certificate or screenshot uploaded.', display_order: 7 },

  // LangChain Quickstart
  { id: 'l1-lc-quickstart', level: 1, track: 'learn', category: 'langchain', title: 'LangChain Quickstart Collection', description: 'Complete the entire LangChain Quickstart collection.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Proof of completion for every course in the Quickstart collection.', display_order: 10 },

  // Prompt library
  { id: 'l1-pl-summarization', level: 1, track: 'build', category: 'prompt_library', title: '5 summarization prompts', description: 'Five summarization prompts, each with at least one iteration and notes on what improved.', source_url: null, proof_type: 'count', acceptance_criteria: 'Five rows in the prompts table with category=summarization, each with at least one iteration.', target_count: 5, display_order: 20 },
  { id: 'l1-pl-extraction', level: 1, track: 'build', category: 'prompt_library', title: '5 data extraction prompts', description: 'Five data extraction prompts with iterations.', source_url: null, proof_type: 'count', acceptance_criteria: 'Five rows in the prompts table with category=data_extraction, each with at least one iteration.', target_count: 5, display_order: 21 },
  { id: 'l1-pl-code', level: 1, track: 'build', category: 'prompt_library', title: '5 code generation prompts', description: 'Five code generation prompts with iterations.', source_url: null, proof_type: 'count', acceptance_criteria: 'Five rows in the prompts table with category=code_generation, each with at least one iteration.', target_count: 5, display_order: 22 },
  { id: 'l1-pl-classification', level: 1, track: 'build', category: 'prompt_library', title: '5 classification/analysis prompts', description: 'Five classification or analysis prompts with iterations.', source_url: null, proof_type: 'count', acceptance_criteria: 'Five rows in the prompts table with category=classification, each with at least one iteration.', target_count: 5, display_order: 23 },

  // Projects 1-3
  { id: 'l1-proj-1', level: 1, track: 'build', category: 'projects', title: 'Project 1 — Vercel + Supabase', description: 'Live Vercel + Supabase app with auth, 2+ tables, full CRUD, Git repo, and README.', source_url: null, proof_type: 'url', acceptance_criteria: 'Live URL, GitHub URL, README link.', display_order: 30 },
  { id: 'l1-proj-2', level: 1, track: 'build', category: 'projects', title: 'Project 2 — Vercel + Supabase', description: 'Second Vercel + Supabase app meeting the same criteria.', source_url: null, proof_type: 'url', acceptance_criteria: 'Live URL, GitHub URL, README link.', display_order: 31 },
  { id: 'l1-proj-3', level: 1, track: 'build', category: 'projects', title: 'Project 3 — Vercel + Supabase', description: 'Third Vercel + Supabase app meeting the same criteria.', source_url: null, proof_type: 'url', acceptance_criteria: 'Live URL, GitHub URL, README link.', display_order: 32 },

  // Dev env + tooling
  { id: 'l1-dev-env', level: 1, track: 'operate', category: 'dev_env', title: 'Local dev environment set up', description: 'Local development environment fully configured.', source_url: null, proof_type: 'narrative', acceptance_criteria: 'Brief description of what was installed and configured.', display_order: 40 },
  { id: 'l1-dev-env-doc', level: 1, track: 'operate', category: 'docs', title: 'Dev environment setup guide', description: 'A setup guide for the next intern.', source_url: null, proof_type: 'url', acceptance_criteria: 'Link to the Notion doc.', display_order: 41 },
  { id: 'l1-open-claw-aware', level: 1, track: 'operate', category: 'agents', title: 'Understand Open Claw and Hermes', description: 'Know what Open Claw and Hermes are and what they are used for.', source_url: null, proof_type: 'narrative', acceptance_criteria: 'Short writeup of each tool and its purpose.', display_order: 42 },

  // In-house software
  { id: 'l1-notion-onboard', level: 1, track: 'operate', category: 'tooling', title: 'Notion onboarding complete', description: 'Navigation, shortcuts, databases, views, page creation.', source_url: null, proof_type: 'narrative', acceptance_criteria: 'Self-report confirmation.', display_order: 50 },
  { id: 'l1-linear-onboard', level: 1, track: 'operate', category: 'tooling', title: 'Linear onboarding complete', description: 'Issues, workflows, labels, cycles.', source_url: null, proof_type: 'narrative', acceptance_criteria: 'Self-report confirmation.', display_order: 51 },
  { id: 'l1-docs-3', level: 1, track: 'operate', category: 'docs', title: '3 internal Notion docs', description: 'Three internal documentation contributions in Notion.', source_url: null, proof_type: 'count', acceptance_criteria: 'Three rows in internal_docs table.', target_count: 3, display_order: 52 },
  { id: 'l1-workflow-doc', level: 1, track: 'operate', category: 'docs', title: 'Linear-to-deployment workflow doc', description: 'Doc showing how a task moves from Linear ticket to deployed code.', source_url: null, proof_type: 'url', acceptance_criteria: 'Link to the Notion doc.', display_order: 53 },

  // Audit shadows
  { id: 'l1-shadow-1', level: 1, track: 'deliver', category: 'audits_shadow', title: 'Audit shadow 1', description: 'Shadow a senior engineer-led audit and write a structured summary.', source_url: null, proof_type: 'narrative', acceptance_criteria: 'Top 3 findings, 1 recommendation, brief summary.', display_order: 60 },
  { id: 'l1-shadow-2', level: 1, track: 'deliver', category: 'audits_shadow', title: 'Audit shadow 2', description: 'Shadow a senior engineer-led audit and write a structured summary.', source_url: null, proof_type: 'narrative', acceptance_criteria: 'Top 3 findings, 1 recommendation, brief summary.', display_order: 61 },
  { id: 'l1-shadow-3', level: 1, track: 'deliver', category: 'audits_shadow', title: 'Audit shadow 3', description: 'Shadow a senior engineer-led audit and write a structured summary.', source_url: null, proof_type: 'narrative', acceptance_criteria: 'Top 3 findings, 1 recommendation, brief summary.', display_order: 62 },

  // Presentation
  { id: 'l1-presentation', level: 1, track: 'deliver', category: 'presentation', title: 'Level 1 final presentation', description: '30–60 minute presentation to leadership covering all Level 1 work.', source_url: null, proof_type: 'narrative', acceptance_criteria: 'Delivered; positive feedback from leadership.', display_order: 99 },

  // ============== LEVEL 2 ==============

  // Anthropic Academy (6)
  { id: 'l2-aa-fluency-smb', level: 2, track: 'learn', category: 'anthropic_academy', title: 'AI Fluency for Small Businesses', description: 'AI literacy applied to SMB context.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Completion certificate or screenshot.', display_order: 1 },
  { id: 'l2-aa-cap-limits', level: 2, track: 'learn', category: 'anthropic_academy', title: 'AI Capabilities and Limitations', description: 'What AI can and cannot do.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Completion certificate or screenshot.', display_order: 2 },
  { id: 'l2-aa-agent-skills', level: 2, track: 'learn', category: 'anthropic_academy', title: 'Introduction to Agent Skills', description: 'Intro to agent skills.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Completion certificate or screenshot.', display_order: 3 },
  { id: 'l2-aa-mcp-advanced', level: 2, track: 'learn', category: 'anthropic_academy', title: 'Model Context Protocol: Advanced Topics', description: 'Advanced MCP.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Completion certificate or screenshot.', display_order: 4 },
  { id: 'l2-aa-bedrock', level: 2, track: 'learn', category: 'anthropic_academy', title: 'Claude with Amazon Bedrock', description: 'Running Claude via AWS Bedrock.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Completion certificate or screenshot.', display_order: 5 },
  { id: 'l2-aa-vertex', level: 2, track: 'learn', category: 'anthropic_academy', title: "Claude with Google Cloud's Vertex AI", description: 'Running Claude via GCP Vertex AI.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Completion certificate or screenshot.', display_order: 6 },

  // LangChain Foundation
  { id: 'l2-lc-foundation', level: 2, track: 'learn', category: 'langchain', title: 'LangChain Foundation Collection', description: 'Complete the full LangChain Foundation collection.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Proof of completion for every course in the Foundation collection.', display_order: 10 },

  // Prompt chains
  { id: 'l2-chain-1', level: 2, track: 'build', category: 'prompt_chains', title: 'Prompt chain 1', description: 'A documented prompt chain solving a real business problem.', source_url: null, proof_type: 'url', acceptance_criteria: 'Architecture, cost analysis, model selection rationale, working demo.', display_order: 20 },
  { id: 'l2-chain-2', level: 2, track: 'build', category: 'prompt_chains', title: 'Prompt chain 2', description: 'Second documented prompt chain.', source_url: null, proof_type: 'url', acceptance_criteria: 'Architecture, cost analysis, model selection rationale, working demo.', display_order: 21 },
  { id: 'l2-chain-3', level: 2, track: 'build', category: 'prompt_chains', title: 'Prompt chain 3', description: 'Third documented prompt chain.', source_url: null, proof_type: 'url', acceptance_criteria: 'Architecture, cost analysis, model selection rationale, working demo.', display_order: 22 },

  // Projects 4-5
  { id: 'l2-proj-4', level: 2, track: 'build', category: 'projects', title: 'Project 4 — Vercel + Supabase w/ RLS', description: 'Live app: RLS, 3+ tables, 1+ API integration.', source_url: null, proof_type: 'url', acceptance_criteria: 'Live URL, GitHub URL, README. RLS documented.', display_order: 30 },
  { id: 'l2-proj-5', level: 2, track: 'build', category: 'projects', title: 'Project 5 — Vercel + Supabase w/ RLS', description: 'Live app, same criteria. At least one of Projects 4 or 5 must be client-facing or an internal team tool.', source_url: null, proof_type: 'url', acceptance_criteria: 'Live URL, GitHub URL, README. At least one of L2 projects is client-facing or internal team tool.', display_order: 31 },

  // AWS Intro
  { id: 'l2-aws-s3-intro', level: 2, track: 'learn', category: 'aws', title: 'AWS S3 intro training', description: 'Upload, permissions, bucket policies, lifecycle rules.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Completion proof.', display_order: 40 },
  { id: 'l2-aws-ec2-intro', level: 2, track: 'learn', category: 'aws', title: 'AWS EC2 intro training', description: 'Launch instance, SSH in, configure security groups.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Completion proof.', display_order: 41 },
  { id: 'l2-aws-s3-bucket', level: 2, track: 'build', category: 'aws', title: 'S3 bucket configured with proper permissions', description: 'A working S3 bucket set up with documented permissions.', source_url: null, proof_type: 'narrative', acceptance_criteria: 'Bucket name, permissions, screenshot.', display_order: 42 },
  { id: 'l2-aws-ec2-launched', level: 2, track: 'build', category: 'aws', title: 'EC2 instance launched and SSH-accessed', description: 'An EC2 instance launched and SSH connection verified.', source_url: null, proof_type: 'narrative', acceptance_criteria: 'Instance ID, screenshot of SSH session.', display_order: 43 },

  // Open Claw
  { id: 'l2-oc-setup', level: 2, track: 'operate', category: 'agents', title: 'Open Claw configured for daily use', description: 'Open Claw or equivalent autonomous agent set up.', source_url: null, proof_type: 'narrative', acceptance_criteria: 'Configuration documented.', display_order: 50 },
  { id: 'l2-oc-prs', level: 2, track: 'operate', category: 'agents', title: '20 Open Claw PRs merged', description: 'Generate 20 PRs using Open Claw over the course of this level. All PRs go through code review.', source_url: null, proof_type: 'count', acceptance_criteria: '20 rows in open_claw_prs with merged_at set.', target_count: 20, display_order: 51 },
  { id: 'l2-oc-doc', level: 2, track: 'operate', category: 'docs', title: 'Open Claw capabilities doc', description: 'Doc covering agent config, strengths, weaknesses, tips for the team.', source_url: null, proof_type: 'url', acceptance_criteria: 'Link to the Notion doc.', display_order: 52 },

  // Project management
  { id: 'l2-sprints', level: 2, track: 'operate', category: 'project_mgmt', title: '3 consecutive Linear sprints managed', description: 'Three consecutive sprints planned, executed, and closed independently.', source_url: null, proof_type: 'narrative', acceptance_criteria: 'Sprint links / screenshots.', display_order: 60 },
  { id: 'l2-github-workflow', level: 2, track: 'operate', category: 'project_mgmt', title: 'Clean GitHub workflow', description: 'Proper branching, PRs, commit messages, contribution history.', source_url: null, proof_type: 'url', acceptance_criteria: 'Link to GitHub profile.', display_order: 61 },
  { id: 'l2-notion-power', level: 2, track: 'operate', category: 'project_mgmt', title: 'Notion power user proficiency', description: 'Demonstrate keyboard shortcuts, databases, views, relations, rollups.', source_url: null, proof_type: 'narrative', acceptance_criteria: 'Self-report or screen-recording.', display_order: 62 },

  // Audits
  { id: 'l2-coled-1', level: 2, track: 'deliver', category: 'audits_coled', title: 'Co-led audit 1', description: 'Co-lead an audit with a senior engineer.', source_url: null, proof_type: 'narrative', acceptance_criteria: 'Audit row in audits table with type=co_led.', display_order: 70 },
  { id: 'l2-coled-2', level: 2, track: 'deliver', category: 'audits_coled', title: 'Co-led audit 2', description: 'Second co-led audit.', source_url: null, proof_type: 'narrative', acceptance_criteria: 'Audit row in audits table with type=co_led.', display_order: 71 },
  { id: 'l2-coled-report', level: 2, track: 'deliver', category: 'audits_coled', title: 'Full audit report (co-led)', description: 'Write the full report for one of the co-led audits and have it reviewed.', source_url: null, proof_type: 'url', acceptance_criteria: 'Link to the report; reviewer feedback in notes.', display_order: 72 },

  // Presentation
  { id: 'l2-presentation', level: 2, track: 'deliver', category: 'presentation', title: 'Level 2 final presentation', description: '30–60 minute presentation to leadership.', source_url: null, proof_type: 'narrative', acceptance_criteria: 'Delivered; positive feedback from leadership.', display_order: 99 },

  // ============== LEVEL 3 ==============

  // NVIDIA Deep Learning Institute (4 required + 2 electives)
  { id: 'l3-nv-genai', level: 3, track: 'learn', category: 'nvidia', title: 'Generative AI Explained', description: 'NVIDIA DLI required course.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Completion proof.', display_order: 1 },
  { id: 'l3-nv-rag-agents', level: 3, track: 'learn', category: 'nvidia', title: 'Building RAG Agents with LLMs', description: 'NVIDIA DLI required course.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Completion proof.', display_order: 2 },
  { id: 'l3-nv-augment-rag', level: 3, track: 'learn', category: 'nvidia', title: 'Augment Your LLM Using RAG', description: 'NVIDIA DLI required course.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Completion proof.', display_order: 3 },
  { id: 'l3-nv-agentic', level: 3, track: 'learn', category: 'nvidia', title: 'Agentic AI Explained', description: 'NVIDIA DLI required course.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Completion proof.', display_order: 4 },
  { id: 'l3-nv-elective-1', level: 3, track: 'learn', category: 'nvidia', title: 'NVIDIA Elective 1', description: 'Self-selected elective from NVIDIA DLI.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Completion proof + written rationale.', display_order: 5 },
  { id: 'l3-nv-elective-2', level: 3, track: 'learn', category: 'nvidia', title: 'NVIDIA Elective 2', description: 'Self-selected elective from NVIDIA DLI.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Completion proof + written rationale.', display_order: 6 },

  // AWS Skill Builder (9)
  { id: 'l3-aws-card-clash', level: 3, track: 'learn', category: 'aws', title: 'AWS Card Clash: Architecture Design Game', description: 'AWS Skill Builder course.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Completion proof.', display_order: 10 },
  { id: 'l3-aws-bedrock-sim', level: 3, track: 'learn', category: 'aws', title: 'AWS SimuLearn: Explore Amazon Bedrock Playgrounds', description: 'AWS Skill Builder course.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Completion proof.', display_order: 11 },
  { id: 'l3-aws-orchestration', level: 3, track: 'learn', category: 'aws', title: 'How Orchestration Works with AI Agents', description: 'AWS Skill Builder course.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Completion proof.', display_order: 12 },
  { id: 'l3-aws-power-hour', level: 3, track: 'learn', category: 'aws', title: 'AWS AI Practitioner Power Hour', description: 'AWS Skill Builder course.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Completion proof.', display_order: 13 },
  { id: 'l3-aws-ec2-intro', level: 3, track: 'learn', category: 'aws', title: 'Introduction to Amazon EC2', description: 'AWS Skill Builder course.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Completion proof.', display_order: 14 },
  { id: 'l3-aws-ec2-build', level: 3, track: 'learn', category: 'aws', title: 'Build with Amazon EC2', description: 'AWS Skill Builder course.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Completion proof.', display_order: 15 },
  { id: 'l3-aws-s3-start', level: 3, track: 'learn', category: 'aws', title: 'Amazon S3 Getting Started', description: 'AWS Skill Builder course.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Completion proof.', display_order: 16 },
  { id: 'l3-aws-s3-intro', level: 3, track: 'learn', category: 'aws', title: 'Introduction to Amazon S3', description: 'AWS Skill Builder course.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Completion proof.', display_order: 17 },
  { id: 'l3-aws-s3-files', level: 3, track: 'learn', category: 'aws', title: 'Amazon S3 Files: Native File System Access', description: 'AWS Skill Builder course.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Completion proof.', display_order: 18 },

  // LangChain Project
  { id: 'l3-lc-project', level: 3, track: 'learn', category: 'langchain', title: 'LangChain Project Collection', description: 'Complete the full LangChain Project collection.', source_url: null, proof_type: 'certificate', acceptance_criteria: 'Proof of completion for every course in the Project collection.', display_order: 20 },

  // AI features
  { id: 'l3-rag-pipeline', level: 3, track: 'build', category: 'ai_features', title: 'Working RAG pipeline', description: 'Real data, embeddings, vector DB, chunking, retrieval + generation.', source_url: null, proof_type: 'url', acceptance_criteria: 'Architecture documentation + demo link.', display_order: 30 },
  { id: 'l3-ai-feature-shipped', level: 3, track: 'build', category: 'ai_features', title: '1 AI-powered feature shipped', description: 'Claude API or OpenAI API integrated into a live product.', source_url: null, proof_type: 'url', acceptance_criteria: 'Live URL where the feature is in use.', display_order: 31 },
  { id: 'l3-eval-method', level: 3, track: 'build', category: 'ai_features', title: 'Evaluation methodology documented', description: 'How prompt/output quality is measured systematically.', source_url: null, proof_type: 'url', acceptance_criteria: 'Link to documentation.', display_order: 32 },

  // Projects 6-8
  { id: 'l3-proj-6', level: 3, track: 'build', category: 'projects', title: 'Project 6 — Level 3 criteria', description: 'Live project meeting all Level 3 criteria.', source_url: null, proof_type: 'url', acceptance_criteria: 'Live URL, GitHub URL, README, architecture doc.', display_order: 40 },
  { id: 'l3-proj-7', level: 3, track: 'build', category: 'projects', title: 'Project 7 — Level 3 criteria', description: 'Live project meeting all Level 3 criteria.', source_url: null, proof_type: 'url', acceptance_criteria: 'Live URL, GitHub URL, README, architecture doc.', display_order: 41 },
  { id: 'l3-proj-8', level: 3, track: 'build', category: 'projects', title: 'Project 8 — Level 3 criteria', description: 'Live project meeting all Level 3 criteria. Across projects 6-8: at least 2 client deliverables or internal tools; at least 1 includes AI feature; at least 1 involves AWS infrastructure.', source_url: null, proof_type: 'url', acceptance_criteria: 'Live URL, GitHub URL, README, architecture doc.', display_order: 42 },

  // Sales
  { id: 'l3-leads-5', level: 3, track: 'deliver', category: 'sales', title: '5 audit leads sourced independently', description: 'Five leads sourced via cold outreach, LinkedIn, networking, or referrals.', source_url: null, proof_type: 'count', acceptance_criteria: 'Five rows in the leads table.', target_count: 5, display_order: 50 },
  { id: 'l3-comm-log', level: 3, track: 'deliver', category: 'sales', title: 'Client communication log', description: 'Every interaction documented (emails, calls, scheduling, follow-ups).', source_url: null, proof_type: 'narrative', acceptance_criteria: 'Lead interactions actively logged.', display_order: 51 },
  { id: 'l3-discovery-call', level: 3, track: 'deliver', category: 'sales', title: 'Run discovery calls', description: 'Ability to identify pain points, qualify prospects, position an audit as the solution.', source_url: null, proof_type: 'narrative', acceptance_criteria: 'Self-report + linked lead notes.', display_order: 52 },

  // Solo audits
  { id: 'l3-solo-1', level: 3, track: 'deliver', category: 'audits_solo', title: 'Solo audit 1', description: 'Run a full audit solo, leadership reviews report before client delivery.', source_url: null, proof_type: 'url', acceptance_criteria: 'Audit row in audits table with type=solo. Report link.', display_order: 60 },
  { id: 'l3-solo-2', level: 3, track: 'deliver', category: 'audits_solo', title: 'Solo audit 2', description: 'Run a full audit solo.', source_url: null, proof_type: 'url', acceptance_criteria: 'Audit row in audits table with type=solo. Report link.', display_order: 61 },
  { id: 'l3-solo-3', level: 3, track: 'deliver', category: 'audits_solo', title: 'Solo audit 3', description: 'Run a full audit solo.', source_url: null, proof_type: 'url', acceptance_criteria: 'Audit row in audits table with type=solo. Report link.', display_order: 62 },
  { id: 'l3-solo-4', level: 3, track: 'deliver', category: 'audits_solo', title: 'Solo audit 4', description: 'Run a full audit solo.', source_url: null, proof_type: 'url', acceptance_criteria: 'Audit row in audits table with type=solo. Report link.', display_order: 63 },
  { id: 'l3-solo-5', level: 3, track: 'deliver', category: 'audits_solo', title: 'Solo audit 5 (self-sourced)', description: 'Self-sourced solo audit.', source_url: null, proof_type: 'url', acceptance_criteria: 'Audit row with type=solo, is_self_sourced=true.', display_order: 64 },
  { id: 'l3-solo-6', level: 3, track: 'deliver', category: 'audits_solo', title: 'Solo audit 6 (self-sourced)', description: 'Self-sourced solo audit.', source_url: null, proof_type: 'url', acceptance_criteria: 'Audit row with type=solo, is_self_sourced=true.', display_order: 65 },
  { id: 'l3-solo-7', level: 3, track: 'deliver', category: 'audits_solo', title: 'Solo audit 7 (self-sourced)', description: 'Self-sourced solo audit.', source_url: null, proof_type: 'url', acceptance_criteria: 'Audit row with type=solo, is_self_sourced=true.', display_order: 66 },
  { id: 'l3-solo-8', level: 3, track: 'deliver', category: 'audits_solo', title: 'Solo audit 8 (self-sourced)', description: 'Self-sourced solo audit.', source_url: null, proof_type: 'url', acceptance_criteria: 'Audit row with type=solo, is_self_sourced=true.', display_order: 67 },
  { id: 'l3-solo-9', level: 3, track: 'deliver', category: 'audits_solo', title: 'Solo audit 9 (self-sourced)', description: 'Self-sourced solo audit.', source_url: null, proof_type: 'url', acceptance_criteria: 'Audit row with type=solo, is_self_sourced=true.', display_order: 68 },
  { id: 'l3-solo-10', level: 3, track: 'deliver', category: 'audits_solo', title: 'Solo audit 10 (self-sourced)', description: 'Self-sourced solo audit — 10 total, 5+ self-sourced.', source_url: null, proof_type: 'url', acceptance_criteria: 'Audit row with type=solo, is_self_sourced=true. Total: 10 solo, 5+ self-sourced.', display_order: 69 },

  // Presentation
  { id: 'l3-presentation', level: 3, track: 'deliver', category: 'presentation', title: 'Level 3 final presentation', description: '30–60 minute presentation to leadership.', source_url: null, proof_type: 'narrative', acceptance_criteria: 'Delivered; positive feedback from leadership.', display_order: 99 },
];
