package db

import (
	"database/sql"
	"fmt"
)

var migrations = []string{
	`
CREATE TABLE IF NOT EXISTS schema_migrations (
  version INTEGER PRIMARY KEY,
  applied_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS countries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  code TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS universities (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  country_id TEXT,
  city TEXT,
  official_url TEXT,
  graduate_research_url TEXT,
  scholarship_url TEXT,
  application_portal_url TEXT,
  application_style TEXT,
  priority TEXT,
  status TEXT,
  vault_path TEXT,
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(country_id) REFERENCES countries(id)
);

CREATE TABLE IF NOT EXISTS university_rankings (
  id TEXT PRIMARY KEY,
  university_id TEXT NOT NULL,
  ranking_provider TEXT NOT NULL,
  overall_rank TEXT,
  subject TEXT,
  subject_rank TEXT,
  year INTEGER,
  source_url TEXT,
  notes TEXT,
  verified_status TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(university_id) REFERENCES universities(id)
);

CREATE TABLE IF NOT EXISTS departments (
  id TEXT PRIMARY KEY,
  university_id TEXT NOT NULL,
  name TEXT NOT NULL,
  official_url TEXT,
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(university_id) REFERENCES universities(id)
);

CREATE TABLE IF NOT EXISTS programs (
  id TEXT PRIMARY KEY,
  program_name TEXT NOT NULL,
  degree_level TEXT,
  university_id TEXT,
  department_id TEXT,
  official_url TEXT,
  application_url TEXT,
  funding_url TEXT,
  deadline TEXT,
  intake TEXT,
  requirements TEXT,
  ielts_requirement TEXT,
  gre_requirement TEXT,
  supervisor_required INTEGER DEFAULT 0,
  application_style TEXT,
  notes TEXT,
  status TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(university_id) REFERENCES universities(id),
  FOREIGN KEY(department_id) REFERENCES departments(id)
);

CREATE TABLE IF NOT EXISTS labs (
  id TEXT PRIMARY KEY,
  lab_name TEXT NOT NULL,
  university_id TEXT,
  department_id TEXT,
  official_url TEXT,
  research_areas TEXT,
  director_professor_id TEXT,
  members TEXT,
  current_projects TEXT,
  funding_notes TEXT,
  status TEXT,
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(university_id) REFERENCES universities(id),
  FOREIGN KEY(department_id) REFERENCES departments(id)
);

CREATE TABLE IF NOT EXISTS professors (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  title TEXT,
  university_id TEXT,
  department_id TEXT,
  email TEXT,
  phone TEXT,
  office_location TEXT,
  profile_photo_url TEXT,
  profile_photo_path TEXT,
  official_profile_url TEXT,
  biography TEXT,
  research_interests_json TEXT,
  supervision_status TEXT,
  funding_status TEXT,
  fit_score INTEGER DEFAULT 0,
  outreach_status TEXT,
  vault_path TEXT,
  personal_notes TEXT,
  last_checked_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(university_id) REFERENCES universities(id),
  FOREIGN KEY(department_id) REFERENCES departments(id)
);

CREATE TABLE IF NOT EXISTS professor_links (
  id TEXT PRIMARY KEY,
  professor_id TEXT NOT NULL,
  link_type TEXT NOT NULL,
  url TEXT NOT NULL,
  source_name TEXT,
  is_primary INTEGER DEFAULT 0,
  last_checked_at TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY(professor_id) REFERENCES professors(id)
);

CREATE TABLE IF NOT EXISTS professor_social_links (
  id TEXT PRIMARY KEY,
  professor_id TEXT NOT NULL,
  platform TEXT NOT NULL,
  url TEXT NOT NULL,
  source_name TEXT,
  last_checked_at TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY(professor_id) REFERENCES professors(id)
);

CREATE TABLE IF NOT EXISTS publications (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  abstract TEXT,
  year INTEGER,
  journal TEXT,
  conference TEXT,
  publisher TEXT,
  doi TEXT UNIQUE,
  url TEXT,
  openalex_id TEXT,
  semantic_scholar_id TEXT,
  orcid_work_id TEXT,
  citation_count INTEGER DEFAULT 0,
  authors_json TEXT,
  keywords_json TEXT,
  source TEXT,
  pdf_file_path TEXT,
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS publication_authors (
  id TEXT PRIMARY KEY,
  publication_id TEXT NOT NULL,
  author_name TEXT NOT NULL,
  author_order INTEGER,
  professor_id TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY(publication_id) REFERENCES publications(id),
  FOREIGN KEY(professor_id) REFERENCES professors(id)
);

CREATE TABLE IF NOT EXISTS professor_publications (
  id TEXT PRIMARY KEY,
  professor_id TEXT NOT NULL,
  publication_id TEXT NOT NULL,
  author_position INTEGER,
  relevance_score INTEGER DEFAULT 0,
  read_status TEXT,
  use_in_email INTEGER DEFAULT 0,
  folder_id TEXT,
  user_notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(professor_id) REFERENCES professors(id),
  FOREIGN KEY(publication_id) REFERENCES publications(id)
);

CREATE TABLE IF NOT EXISTS scholarships (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  university_id TEXT,
  country_id TEXT,
  official_url TEXT,
  funding_type TEXT,
  deadline TEXT,
  status TEXT,
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(university_id) REFERENCES universities(id),
  FOREIGN KEY(country_id) REFERENCES countries(id)
);

CREATE TABLE IF NOT EXISTS application_folders (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  country_id TEXT NOT NULL,
  university_id TEXT NOT NULL,
  department_id TEXT,
  program_id TEXT,
  lab_id TEXT,
  primary_professor_id TEXT,
  scholarship_id TEXT,
  research_topic TEXT,
  application_style TEXT,
  priority TEXT,
  fit_score INTEGER DEFAULT 0,
  status TEXT NOT NULL,
  deadline TEXT,
  next_action TEXT,
  vault_path TEXT,
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(country_id) REFERENCES countries(id),
  FOREIGN KEY(university_id) REFERENCES universities(id),
  FOREIGN KEY(department_id) REFERENCES departments(id),
  FOREIGN KEY(program_id) REFERENCES programs(id),
  FOREIGN KEY(lab_id) REFERENCES labs(id),
  FOREIGN KEY(primary_professor_id) REFERENCES professors(id),
  FOREIGN KEY(scholarship_id) REFERENCES scholarships(id)
);

CREATE TABLE IF NOT EXISTS folder_professors (
  id TEXT PRIMARY KEY,
  folder_id TEXT NOT NULL,
  professor_id TEXT NOT NULL,
  role TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY(folder_id) REFERENCES application_folders(id),
  FOREIGN KEY(professor_id) REFERENCES professors(id)
);

CREATE TABLE IF NOT EXISTS documents (
  id TEXT PRIMARY KEY,
  document_type TEXT NOT NULL,
  base_title TEXT NOT NULL,
  general_notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS document_versions (
  id TEXT PRIMARY KEY,
  document_id TEXT NOT NULL,
  version_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_hash TEXT,
  file_type TEXT,
  country_id TEXT,
  university_id TEXT,
  program_id TEXT,
  professor_id TEXT,
  folder_id TEXT,
  topic TEXT,
  status TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(document_id) REFERENCES documents(id),
  FOREIGN KEY(country_id) REFERENCES countries(id),
  FOREIGN KEY(university_id) REFERENCES universities(id),
  FOREIGN KEY(program_id) REFERENCES programs(id),
  FOREIGN KEY(professor_id) REFERENCES professors(id),
  FOREIGN KEY(folder_id) REFERENCES application_folders(id)
);

CREATE TABLE IF NOT EXISTS folder_documents (
  id TEXT PRIMARY KEY,
  folder_id TEXT NOT NULL,
  document_version_id TEXT NOT NULL,
  purpose TEXT,
  sent_status TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(folder_id) REFERENCES application_folders(id),
  FOREIGN KEY(document_version_id) REFERENCES document_versions(id)
);

CREATE TABLE IF NOT EXISTS email_threads (
  id TEXT PRIMARY KEY,
  folder_id TEXT,
  professor_id TEXT,
  subject TEXT,
  status TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(folder_id) REFERENCES application_folders(id),
  FOREIGN KEY(professor_id) REFERENCES professors(id)
);

CREATE TABLE IF NOT EXISTS emails (
  id TEXT PRIMARY KEY,
  thread_id TEXT,
  folder_id TEXT,
  professor_id TEXT,
  university_id TEXT,
  subject TEXT,
  body TEXT,
  email_type TEXT,
  direction TEXT,
  status TEXT,
  sent_at TEXT,
  received_at TEXT,
  replied_at TEXT,
  external_provider TEXT,
  external_message_id TEXT,
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(thread_id) REFERENCES email_threads(id),
  FOREIGN KEY(folder_id) REFERENCES application_folders(id),
  FOREIGN KEY(professor_id) REFERENCES professors(id),
  FOREIGN KEY(university_id) REFERENCES universities(id)
);

CREATE TABLE IF NOT EXISTS email_attachments (
  id TEXT PRIMARY KEY,
  email_id TEXT NOT NULL,
  document_version_id TEXT,
  file_name TEXT,
  file_path TEXT,
  file_hash TEXT,
  sent_at TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY(email_id) REFERENCES emails(id),
  FOREIGN KEY(document_version_id) REFERENCES document_versions(id)
);

CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  folder_id TEXT,
  professor_id TEXT,
  due_date TEXT,
  priority TEXT,
  action_type TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(folder_id) REFERENCES application_folders(id),
  FOREIGN KEY(professor_id) REFERENCES professors(id)
);

CREATE TABLE IF NOT EXISTS timeline_events (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  folder_id TEXT,
  event_type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  occurred_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY(folder_id) REFERENCES application_folders(id)
);

CREATE TABLE IF NOT EXISTS notes (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  folder_id TEXT,
  title TEXT,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS source_records (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  source_type TEXT,
  source_url TEXT,
  captured_text TEXT,
  confidence INTEGER DEFAULT 0,
  verified_status TEXT DEFAULT 'unverified',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS prompt_templates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  description TEXT,
  system_instruction TEXT,
  user_prompt_template TEXT NOT NULL,
  json_schema TEXT NOT NULL,
  variables_json TEXT,
  version INTEGER DEFAULT 1,
  is_default INTEGER DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS import_jobs (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL,
  source_type TEXT,
  status TEXT NOT NULL,
  raw_input TEXT,
  preview_json TEXT,
  result_summary TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS vault_files (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_hash TEXT,
  file_role TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  last_synced_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS file_snapshots (
  id TEXT PRIMARY KEY,
  vault_file_id TEXT NOT NULL,
  snapshot_path TEXT NOT NULL,
  file_hash TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY(vault_file_id) REFERENCES vault_files(id)
);

CREATE VIRTUAL TABLE IF NOT EXISTS search_index USING fts5(
  entity_type,
  entity_id,
  title,
  body,
  tokenize='porter unicode61'
);

CREATE INDEX IF NOT EXISTS idx_universities_country ON universities(country_id);
CREATE INDEX IF NOT EXISTS idx_professors_university ON professors(university_id);
CREATE INDEX IF NOT EXISTS idx_folders_status ON application_folders(status);
CREATE INDEX IF NOT EXISTS idx_folders_deadline ON application_folders(deadline);
CREATE INDEX IF NOT EXISTS idx_tasks_due_status ON tasks(due_date, status);
CREATE INDEX IF NOT EXISTS idx_timeline_folder ON timeline_events(folder_id, occurred_at);
CREATE INDEX IF NOT EXISTS idx_documents_folder ON document_versions(folder_id);
`,
	`
ALTER TABLE scholarships ADD COLUMN program_id TEXT;
ALTER TABLE scholarships ADD COLUMN amount TEXT;
ALTER TABLE scholarships ADD COLUMN coverage TEXT;
ALTER TABLE scholarships ADD COLUMN eligibility TEXT;
ALTER TABLE scholarships ADD COLUMN application_url TEXT;
ALTER TABLE scholarships ADD COLUMN required_documents TEXT;

ALTER TABLE professor_publications ADD COLUMN is_corresponding_author INTEGER DEFAULT 0;

ALTER TABLE folder_documents ADD COLUMN document_id TEXT;
ALTER TABLE folder_documents ADD COLUMN purpose_status TEXT;
ALTER TABLE folder_documents ADD COLUMN sent_to_professor_id TEXT;
ALTER TABLE folder_documents ADD COLUMN sent_with_email_id TEXT;
ALTER TABLE folder_documents ADD COLUMN sent_at TEXT;
ALTER TABLE folder_documents ADD COLUMN notes TEXT;

ALTER TABLE tasks ADD COLUMN task_type TEXT;
ALTER TABLE tasks ADD COLUMN related_university_id TEXT;
ALTER TABLE tasks ADD COLUMN related_paper_id TEXT;
ALTER TABLE tasks ADD COLUMN related_document_id TEXT;

ALTER TABLE timeline_events ADD COLUMN source TEXT;
ALTER TABLE timeline_events ADD COLUMN related_file_path TEXT;

ALTER TABLE source_records ADD COLUMN source_name TEXT;
ALTER TABLE source_records ADD COLUMN imported_at TEXT;
ALTER TABLE source_records ADD COLUMN fields_found TEXT;
ALTER TABLE source_records ADD COLUMN confidence_score INTEGER DEFAULT 0;
ALTER TABLE source_records ADD COLUMN raw_snapshot_path TEXT;
ALTER TABLE source_records ADD COLUMN notes TEXT;

CREATE INDEX IF NOT EXISTS idx_programs_university ON programs(university_id);
CREATE INDEX IF NOT EXISTS idx_labs_university ON labs(university_id);
CREATE INDEX IF NOT EXISTS idx_scholarships_deadline ON scholarships(deadline);
CREATE INDEX IF NOT EXISTS idx_publications_year ON publications(year);
CREATE INDEX IF NOT EXISTS idx_emails_folder ON emails(folder_id);
CREATE INDEX IF NOT EXISTS idx_vault_files_entity ON vault_files(entity_type, entity_id);
`,
	`
INSERT INTO prompt_templates(
  id, name, entity_type, description, system_instruction, user_prompt_template, json_schema,
  variables_json, version, is_default, created_at, updated_at
)
SELECT 'default-university-import', 'University import', 'university',
  'Collect structured university, program, funding, and ranking information with source URLs.',
  'Return strictly valid JSON only. Do not include markdown. Do not invent missing data. Use null when unknown. Prefer official university pages.',
  'Known information:
- University name: {{university_name}}
- Country: {{country}}
- My research interests: {{research_interests}}

Return structured PhD application information with source URLs.',
  '{"type":"object","required":["name","country"],"properties":{"name":{"type":"string"},"country":{"type":"string"},"city":{"type":["string","null"]},"official_url":{"type":["string","null"]},"sources":{"type":"array"}}}',
  '["university_name","country","research_interests"]', 1, 1, datetime('now'), datetime('now')
WHERE NOT EXISTS (SELECT 1 FROM prompt_templates WHERE id = 'default-university-import');

INSERT INTO prompt_templates(
  id, name, entity_type, description, system_instruction, user_prompt_template, json_schema,
  variables_json, version, is_default, created_at, updated_at
)
SELECT 'default-professor-import', 'Professor import', 'professor',
  'Create a professor profile for supervisor outreach while keeping academic links separate from social links.',
  'Return strictly valid JSON only. Do not include markdown. Do not invent missing data. Use null when unknown. Include source URLs.',
  'Known information:
- Professor/profile link: {{profile_url}}
- University: {{university_name}}
- My research interests: {{research_interests}}

Return a professor profile with selected publications and sources.',
  '{"type":"object","required":["full_name"],"properties":{"full_name":{"type":"string"},"title":{"type":["string","null"]},"email":{"type":["string","null"]},"research_interests":{"type":"array"},"sources":{"type":"array"}}}',
  '["profile_url","university_name","research_interests"]', 1, 1, datetime('now'), datetime('now')
WHERE NOT EXISTS (SELECT 1 FROM prompt_templates WHERE id = 'default-professor-import');

INSERT INTO prompt_templates(
  id, name, entity_type, description, system_instruction, user_prompt_template, json_schema,
  variables_json, version, is_default, created_at, updated_at
)
SELECT 'default-paper-import', 'Paper import', 'paper',
  'Structure academic paper metadata for supervisor matching and email preparation.',
  'Return strictly valid JSON only. Do not include markdown. Do not invent missing data. Use null when unknown. Include DOI and source URLs when available.',
  'Known information:
- DOI or title: {{paper_identifier}}
- My research interests: {{research_interests}}

Return paper metadata, relevance score, and a suggested email sentence.',
  '{"type":"object","required":["title"],"properties":{"title":{"type":"string"},"authors":{"type":"array"},"year":{"type":["integer","null"]},"doi":{"type":["string","null"]},"sources":{"type":"array"}}}',
  '["paper_identifier","research_interests"]', 1, 1, datetime('now'), datetime('now')
WHERE NOT EXISTS (SELECT 1 FROM prompt_templates WHERE id = 'default-paper-import');
`,
	`
CREATE TABLE IF NOT EXISTS folder_publications (
  id TEXT PRIMARY KEY,
  folder_id TEXT NOT NULL,
  publication_id TEXT NOT NULL,
  relevance_score INTEGER DEFAULT 0,
  read_status TEXT,
  use_in_email INTEGER DEFAULT 0,
  user_notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(folder_id) REFERENCES application_folders(id),
  FOREIGN KEY(publication_id) REFERENCES publications(id)
);

CREATE INDEX IF NOT EXISTS idx_folder_publications_folder ON folder_publications(folder_id);
`,
	`
ALTER TABLE universities ADD COLUMN state TEXT;
ALTER TABLE universities ADD COLUMN logo_image_path TEXT;
ALTER TABLE universities ADD COLUMN cover_image_path TEXT;
`,
	`
ALTER TABLE application_folders ADD COLUMN display_title TEXT;
ALTER TABLE application_folders ADD COLUMN display_title_override TEXT;
ALTER TABLE application_folders ADD COLUMN next_action_generated TEXT;
ALTER TABLE application_folders ADD COLUMN next_action_manual TEXT;
ALTER TABLE application_folders ADD COLUMN next_action_source TEXT DEFAULT 'generated';
ALTER TABLE application_folders ADD COLUMN source_verification_status TEXT DEFAULT 'unverified';

UPDATE application_folders
SET display_title = coalesce(title, ''),
    next_action_generated = coalesce(next_action, ''),
    next_action_source = 'generated'
WHERE display_title IS NULL OR next_action_generated IS NULL;

ALTER TABLE professor_links ADD COLUMN category TEXT DEFAULT 'academic';
ALTER TABLE professor_links ADD COLUMN label TEXT;
ALTER TABLE professor_links ADD COLUMN source_url TEXT;
ALTER TABLE professor_links ADD COLUMN verification_status TEXT DEFAULT 'unverified';
ALTER TABLE professor_links ADD COLUMN updated_at TEXT;

UPDATE professor_links
SET category = coalesce(category, 'academic'),
    label = coalesce(label, source_name),
    updated_at = coalesce(updated_at, created_at)
WHERE updated_at IS NULL;
`,
	`
ALTER TABLE emails ADD COLUMN sender_email TEXT;
ALTER TABLE emails ADD COLUMN recipient_emails TEXT;
ALTER TABLE emails ADD COLUMN cc_emails TEXT;

UPDATE prompt_templates
SET description = 'Investigate a university PhD program or graduate research page and return paste-ready JSON for the university form plus related program and funding notes.',
    system_instruction = 'Return strictly valid JSON only. Do not include markdown. Do not invent missing data. Use null when unknown. Prefer official university pages and include source URLs for every important claim.',
    user_prompt_template = 'Investigate this university PhD program or graduate research page for my private PhD command center.

Source URL: {{source_url}}
University name if known: {{university_name}}
Country if known: {{country}}
My research interests: {{research_interests}}

Return JSON with these top-level keys:
- university: fields that can be pasted into the University form.
- programs: array of PhD/research degree programs found on the page.
- scholarships: array of funding or scholarship routes found on official pages.
- admissions_contacts: array of official admissions, graduate school, school, or department email addresses if visible.
- source_evidence: array of objects with url, field, quote_or_summary, confidence.

Use camelCase keys compatible with the app forms, such as name, countryName, city, state, officialUrl, graduateResearchUrl, scholarshipUrl, applicationPortalUrl, applicationStyle, priority, status, notes, programName, degreeLevel, deadline, intake, requirements, supervisorRequired, fundingType, amount, coverage, eligibility, applicationUrl, requiredDocuments.',
    json_schema = '{"type":"object","required":["university","source_evidence"],"properties":{"university":{"type":"object"},"programs":{"type":"array","items":{"type":"object"}},"scholarships":{"type":"array","items":{"type":"object"}},"admissions_contacts":{"type":"array","items":{"type":"string"}},"source_evidence":{"type":"array","items":{"type":"object"}}}}',
    variables_json = '["source_url","university_name","country","research_interests"]',
    version = version + 1,
    updated_at = datetime('now')
WHERE id = 'default-university-import';

UPDATE prompt_templates
SET description = 'Investigate a professor profile and return paste-ready JSON, including normalized academic, scholar, social, lab, and publication links.',
    system_instruction = 'Return strictly valid JSON only. Do not include markdown. Do not invent missing data. Use null when unknown. Include source URLs. Do not guess age or private personal facts.',
    user_prompt_template = 'Investigate this potential PhD supervisor for my private PhD command center.

Professor/profile URL: {{profile_url}}
University: {{university_name}}
My research interests: {{research_interests}}

Return JSON with:
- professor: paste-ready fields for the Professor form.
- links: array of normalized links with linkType, label, url, sourceName, verificationStatus. Include university_profile, google_scholar, orcid, semantic_scholar, openalex, scopus, researchgate, linkedin, lab_page, personal_website, other when found.
- publications: selected recent or highly relevant publications with title, year, authors, doi, url, relevanceScore, useInEmail, userNotes.
- source_evidence: array of objects with url, field, quote_or_summary, confidence.

Use camelCase app keys such as fullName, title, email, profilePhotoUrl, officialProfileUrl, biography, researchInterests, supervisionStatus, fundingStatus, fitScore, outreachStatus, personalNotes.',
    json_schema = '{"type":"object","required":["professor","source_evidence"],"properties":{"professor":{"type":"object"},"links":{"type":"array","items":{"type":"object"}},"publications":{"type":"array","items":{"type":"object"}},"source_evidence":{"type":"array","items":{"type":"object"}}}}',
    variables_json = '["profile_url","university_name","research_interests"]',
    version = version + 1,
    updated_at = datetime('now')
WHERE id = 'default-professor-import';

INSERT INTO prompt_templates(
  id, name, entity_type, description, system_instruction, user_prompt_template, json_schema,
  variables_json, version, is_default, created_at, updated_at
)
SELECT 'default-program-investigation', 'Program investigation', 'program',
  'Investigate a PhD program page and return paste-ready Program JSON with requirements, deadlines, supervisor rules, and funding links.',
  'Return strictly valid JSON only. Do not include markdown. Do not invent missing data. Use null when unknown. Prefer official sources and include source evidence.',
  'Investigate this PhD program page.

Program URL: {{program_url}}
University: {{university_name}}
Country: {{country}}
My research interests: {{research_interests}}

Return JSON with:
- program: paste-ready Program form fields.
- scholarships: funding routes connected to this program, if any.
- professors_or_labs: relevant supervisors, labs, or research groups mentioned.
- source_evidence: array with url, field, quote_or_summary, confidence.

Use camelCase keys such as programName, degreeLevel, universityName, officialUrl, applicationUrl, fundingUrl, deadline, intake, requirements, ieltsRequirement, greRequirement, supervisorRequired, applicationStyle, notes, status.',
  '{"type":"object","required":["program","source_evidence"],"properties":{"program":{"type":"object"},"scholarships":{"type":"array","items":{"type":"object"}},"professors_or_labs":{"type":"array","items":{"type":"object"}},"source_evidence":{"type":"array","items":{"type":"object"}}}}',
  '["program_url","university_name","country","research_interests"]', 1, 1, datetime('now'), datetime('now')
WHERE NOT EXISTS (SELECT 1 FROM prompt_templates WHERE id = 'default-program-investigation');

INSERT INTO prompt_templates(
  id, name, entity_type, description, system_instruction, user_prompt_template, json_schema,
  variables_json, version, is_default, created_at, updated_at
)
SELECT 'default-professor-link-scan', 'Professor link scan', 'professor',
  'Find official, scholar, publication, lab, and social links for a professor without adding one database column per link type.',
  'Return strictly valid JSON only. Do not include markdown. Do not invent missing data. Include source URLs. Do not include private personal information.',
  'Find verified links for this professor.

Professor name: {{professor_name}}
University: {{university_name}}
Known profile URL: {{profile_url}}

Return JSON with:
- links: array of objects with linkType, label, url, sourceName, isPrimary, verificationStatus.
- notes: concise notes about uncertain or duplicate identities.
- source_evidence: array with url, field, quote_or_summary, confidence.

Allowed linkType values include university_profile, google_scholar, orcid, semantic_scholar, openalex, scopus, researchgate, linkedin, facebook, x_twitter, personal_website, lab_page, other.',
  '{"type":"object","required":["links"],"properties":{"links":{"type":"array","items":{"type":"object"}},"notes":{"type":["string","null"]},"source_evidence":{"type":"array","items":{"type":"object"}}}}',
  '["professor_name","university_name","profile_url"]', 1, 1, datetime('now'), datetime('now')
WHERE NOT EXISTS (SELECT 1 FROM prompt_templates WHERE id = 'default-professor-link-scan');
`,
	`
ALTER TABLE application_folders ADD COLUMN funding_status TEXT;
ALTER TABLE application_folders ADD COLUMN official_url TEXT;

ALTER TABLE folder_professors ADD COLUMN outreach_stage TEXT DEFAULT 'Not contacted';
ALTER TABLE folder_professors ADD COLUMN latest_outcome TEXT;
ALTER TABLE folder_professors ADD COLUMN first_email_sent_at TEXT;
ALTER TABLE folder_professors ADD COLUMN follow_up_1_due_at TEXT;
ALTER TABLE folder_professors ADD COLUMN follow_up_1_sent_at TEXT;
ALTER TABLE folder_professors ADD COLUMN follow_up_2_due_at TEXT;
ALTER TABLE folder_professors ADD COLUMN follow_up_2_sent_at TEXT;
ALTER TABLE folder_professors ADD COLUMN next_follow_up_due_at TEXT;
ALTER TABLE folder_professors ADD COLUMN reply_received_at TEXT;
ALTER TABLE folder_professors ADD COLUMN rejection_reason TEXT;
ALTER TABLE folder_professors ADD COLUMN positive_notes TEXT;
ALTER TABLE folder_professors ADD COLUMN requested_documents TEXT;
ALTER TABLE folder_professors ADD COLUMN notes TEXT;
ALTER TABLE folder_professors ADD COLUMN email_thread_id TEXT;
ALTER TABLE folder_professors ADD COLUMN updated_at TEXT;

UPDATE folder_professors
SET outreach_stage = coalesce(outreach_stage, 'Not contacted'),
    updated_at = coalesce(updated_at, created_at);

ALTER TABLE tasks ADD COLUMN email_thread_id TEXT;
ALTER TABLE tasks ADD COLUMN action_key TEXT;
ALTER TABLE tasks ADD COLUMN generated_by_rule TEXT;
ALTER TABLE tasks ADD COLUMN locked_until_stage TEXT;
ALTER TABLE tasks ADD COLUMN due_rule TEXT;
ALTER TABLE tasks ADD COLUMN completed_at TEXT;
ALTER TABLE tasks ADD COLUMN cancelled_reason TEXT;

CREATE INDEX IF NOT EXISTS idx_folder_professors_stage ON folder_professors(folder_id, professor_id, outreach_stage);
CREATE INDEX IF NOT EXISTS idx_tasks_action_key ON tasks(folder_id, professor_id, action_key);
`,
	`
ALTER TABLE publications ADD COLUMN main_idea TEXT;
ALTER TABLE publications ADD COLUMN why_relevant TEXT;
ALTER TABLE publications ADD COLUMN methods_data TEXT;
ALTER TABLE publications ADD COLUMN email_mention TEXT;
ALTER TABLE publications ADD COLUMN research_gap TEXT;

ALTER TABLE emails ADD COLUMN snippet TEXT;
ALTER TABLE emails ADD COLUMN provider_thread_id TEXT;
ALTER TABLE emails ADD COLUMN provider_message_id TEXT;
ALTER TABLE emails ADD COLUMN in_reply_to TEXT;
ALTER TABLE emails ADD COLUMN references_header TEXT;
ALTER TABLE emails ADD COLUMN mailbox TEXT;
ALTER TABLE emails ADD COLUMN labels TEXT;

ALTER TABLE email_threads ADD COLUMN provider_thread_id TEXT;
ALTER TABLE email_threads ADD COLUMN mailbox TEXT;

CREATE INDEX IF NOT EXISTS idx_emails_provider_message ON emails(external_provider, provider_message_id);
CREATE INDEX IF NOT EXISTS idx_emails_provider_thread ON emails(external_provider, provider_thread_id);
CREATE INDEX IF NOT EXISTS idx_email_threads_provider_thread ON email_threads(provider_thread_id);
`,
	`
CREATE TABLE IF NOT EXISTS university_contacts (
  id TEXT PRIMARY KEY,
  university_id TEXT NOT NULL,
  label TEXT NOT NULL,
  email TEXT NOT NULL,
  contact_type TEXT NOT NULL,
  notes TEXT,
  linked_email_thread_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(university_id) REFERENCES universities(id),
  FOREIGN KEY(linked_email_thread_id) REFERENCES email_threads(id)
);

ALTER TABLE emails ADD COLUMN university_contact_id TEXT;
ALTER TABLE email_threads ADD COLUMN university_contact_id TEXT;

CREATE INDEX IF NOT EXISTS idx_university_contacts_university ON university_contacts(university_id);
CREATE INDEX IF NOT EXISTS idx_university_contacts_email ON university_contacts(email);
CREATE INDEX IF NOT EXISTS idx_emails_university_contact ON emails(university_contact_id);
CREATE INDEX IF NOT EXISTS idx_email_threads_university_contact ON email_threads(university_contact_id);
`,
	`
ALTER TABLE application_folders ADD COLUMN programme_name TEXT;
ALTER TABLE application_folders ADD COLUMN programme_degree_level TEXT;
ALTER TABLE application_folders ADD COLUMN programme_url TEXT;
ALTER TABLE application_folders ADD COLUMN programme_application_url TEXT;
ALTER TABLE application_folders ADD COLUMN programme_funding_url TEXT;
ALTER TABLE application_folders ADD COLUMN programme_intake TEXT;
ALTER TABLE application_folders ADD COLUMN programme_requirements TEXT;
ALTER TABLE application_folders ADD COLUMN programme_ielts_requirement TEXT;
ALTER TABLE application_folders ADD COLUMN programme_gre_requirement TEXT;
ALTER TABLE application_folders ADD COLUMN programme_supervisor_required INTEGER DEFAULT 0;
ALTER TABLE application_folders ADD COLUMN has_scholarship INTEGER DEFAULT 0;
ALTER TABLE application_folders ADD COLUMN scholarship_name TEXT;
ALTER TABLE application_folders ADD COLUMN scholarship_funding_type TEXT;
ALTER TABLE application_folders ADD COLUMN scholarship_amount TEXT;
ALTER TABLE application_folders ADD COLUMN scholarship_coverage TEXT;
ALTER TABLE application_folders ADD COLUMN scholarship_eligibility TEXT;
ALTER TABLE application_folders ADD COLUMN scholarship_application_url TEXT;
ALTER TABLE application_folders ADD COLUMN scholarship_required_documents TEXT;
ALTER TABLE application_folders ADD COLUMN scholarship_deadline TEXT;
ALTER TABLE application_folders ADD COLUMN legacy_title TEXT;
ALTER TABLE application_folders ADD COLUMN source_program_id TEXT;
ALTER TABLE application_folders ADD COLUMN source_scholarship_id TEXT;

UPDATE application_folders
SET legacy_title = coalesce(legacy_title, title),
    source_program_id = coalesce(source_program_id, program_id),
    source_scholarship_id = coalesce(source_scholarship_id, scholarship_id),
    programme_name = coalesce(programme_name, (SELECT program_name FROM programs WHERE programs.id = application_folders.program_id)),
    programme_degree_level = coalesce(programme_degree_level, (SELECT degree_level FROM programs WHERE programs.id = application_folders.program_id)),
    programme_url = coalesce(programme_url, (SELECT official_url FROM programs WHERE programs.id = application_folders.program_id)),
    programme_application_url = coalesce(programme_application_url, (SELECT application_url FROM programs WHERE programs.id = application_folders.program_id)),
    programme_funding_url = coalesce(programme_funding_url, (SELECT funding_url FROM programs WHERE programs.id = application_folders.program_id)),
    programme_intake = coalesce(programme_intake, (SELECT intake FROM programs WHERE programs.id = application_folders.program_id)),
    programme_requirements = coalesce(programme_requirements, (SELECT requirements FROM programs WHERE programs.id = application_folders.program_id)),
    programme_ielts_requirement = coalesce(programme_ielts_requirement, (SELECT ielts_requirement FROM programs WHERE programs.id = application_folders.program_id)),
    programme_gre_requirement = coalesce(programme_gre_requirement, (SELECT gre_requirement FROM programs WHERE programs.id = application_folders.program_id)),
    programme_supervisor_required = coalesce(programme_supervisor_required, (SELECT supervisor_required FROM programs WHERE programs.id = application_folders.program_id), 0),
    has_scholarship = CASE
      WHEN coalesce(has_scholarship, 0) = 1
        OR scholarship_id IS NOT NULL
        OR lower(coalesce(funding_status, '')) LIKE '%scholarship%'
        OR lower(coalesce(funding_status, '')) LIKE '%funded%'
        OR lower(coalesce(funding_status, '')) LIKE '%funding%'
      THEN 1 ELSE 0 END,
    scholarship_name = coalesce(scholarship_name, (SELECT name FROM scholarships WHERE scholarships.id = application_folders.scholarship_id)),
    scholarship_funding_type = coalesce(scholarship_funding_type, (SELECT funding_type FROM scholarships WHERE scholarships.id = application_folders.scholarship_id)),
    scholarship_amount = coalesce(scholarship_amount, (SELECT amount FROM scholarships WHERE scholarships.id = application_folders.scholarship_id)),
    scholarship_coverage = coalesce(scholarship_coverage, (SELECT coverage FROM scholarships WHERE scholarships.id = application_folders.scholarship_id)),
    scholarship_eligibility = coalesce(scholarship_eligibility, (SELECT eligibility FROM scholarships WHERE scholarships.id = application_folders.scholarship_id)),
    scholarship_application_url = coalesce(scholarship_application_url, (SELECT application_url FROM scholarships WHERE scholarships.id = application_folders.scholarship_id)),
    scholarship_required_documents = coalesce(scholarship_required_documents, (SELECT required_documents FROM scholarships WHERE scholarships.id = application_folders.scholarship_id)),
    scholarship_deadline = coalesce(scholarship_deadline, (SELECT deadline FROM scholarships WHERE scholarships.id = application_folders.scholarship_id));

UPDATE search_index
SET entity_type = 'application'
WHERE entity_type = 'application_folder';

UPDATE timeline_events
SET entity_type = 'application'
WHERE entity_type = 'application_folder';
`,
}

func (d *DB) Migrate() error {
	if _, err := d.Conn.Exec(migrations[0]); err != nil {
		return err
	}

	for version, migration := range migrations {
		targetVersion := version + 1
		applied, err := migrationApplied(d.Conn, targetVersion)
		if err != nil {
			return err
		}
		if applied {
			continue
		}
		if _, err := d.Conn.Exec(migration); err != nil {
			return fmt.Errorf("migration %d: %w", targetVersion, err)
		}
		if _, err := d.Conn.Exec("INSERT INTO schema_migrations(version) VALUES (?)", targetVersion); err != nil {
			return err
		}
	}

	return nil
}

func migrationApplied(conn *sql.DB, version int) (bool, error) {
	var exists int
	err := conn.QueryRow("SELECT 1 FROM schema_migrations WHERE version = ?", version).Scan(&exists)
	if err == sql.ErrNoRows {
		return false, nil
	}
	return exists == 1, err
}
