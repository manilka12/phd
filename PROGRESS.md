# Progress

## Phase 1 - confusing UI fixes

Completed:

- Renamed the main workflow from Applications/Application Folders to Scholarship Programmes in the sidebar, list page, detail page, imports, document linking, and related professor/lab/programme tabs.
- Removed Programs, Scholarships, and Labs from the main sidebar while leaving their routes available as supporting internal pages.
- Changed scholarship programme title handling so the programme/opportunity name is primary, followed by PhD programme, professor plus topic, then university.
- Removed the visible "Transparent checklist" label and replaced checklist navigation with a typed Action Roadmap.
- Added image load failure fallbacks for professor avatars so broken image icons are not shown.
- Reworked the Tasks page into compact summary tiles, sortable all-task table, and a smaller board preview.
- Added task edit, mark done, reschedule backend plumbing, and compact task row actions.
- Hid internal IMAP import notes from email conversation/body previews.

Verification:

- `npm run build` passes.
- `go test ./...` passes.
- Local browser smoke check passed for `/papers/paper-1` and `/folders/demo-sydney-ai`.

## Phase 2 - workflow correctness

Completed:

- Added per-scholarship-programme professor outreach fields on `folder_professors`, including contact stage, latest outcome, first email date, follow-up due/sent dates, reply date, rejection/positive notes, requested documents, and linked email thread.
- Added frontend/backend types and APIs for `UpdateOutreachStage`, `MarkProfessorReply`, `MarkOpportunityPositive`, and `MarkOpportunityRejected`.
- Moved visible outreach management away from the global professor dropdown and into the Scholarship Programme detail page's Professor Outreach panel.
- Added backend workflow-based next action calculation from required fields, professors, professor email, papers, email state, outreach outcomes, follow-up due dates, and open generated tasks.
- Added conditional task generation for setup blockers, professor paper work, paper summary, first email drafting, inbound replies, first-email waiting state, follow-up 1, follow-up 2, and positive-reply document preparation.
- Added follow-up scheduling rules: first email schedules follow-up 1 in 14 days, follow-up 1 schedules follow-up 2 in 7 days, and follow-up 2 schedules a final wait/close task.
- Added task model fields for action keys, generated rules, related university/paper/document/email thread, locked stage metadata, due rules, completion timestamps, and cancellation reasons.

Verification:

- `npm run build` passes.
- `go test ./...` passes.
- Local browser smoke check passed for `/folders`, `/folders/demo-sydney-ai`, and `/tasks`.

## Phase 3 - email and paper workflow

Completed:

- Replaced the active frontend/backend status-to-next-action fallbacks with backend workflow generation after save, preserving only explicit manual overrides.
- Updated IMAP sync to fetch full messages instead of headers only, extract text/plain bodies with HTML fallback, store snippets, and index real body content.
- Added provider/thread metadata storage for synced emails: provider thread ID, provider message ID, In-Reply-To, References, mailbox, and labels.
- Improved IMAP thread grouping by provider message/reference metadata and normalized subject context instead of always creating a new thread.
- Kept IMAP import notes internal; email list, thread, and professor previews now prefer real body/snippet/subject content.
- Added paper summary fields for main idea, relevance, methods/data, email mention, and research gap.
- Made the paper detail page editable for read status, use-in-email, metadata, notes, and summary fields.
- Updated paper read statuses to the workflow set: To read, Reading, Summarized, Use in email, Not relevant.
- Made paper status/use-in-email updates refresh related scholarship programme workflows and trigger first-email draft tasks when appropriate.

Verification:

- `npm run build` passes.
- `go test ./...` passes.

## Phase 4 - full redesign

Completed:

- Grouped Scholarship Programme papers by professor in the detail-page command center.
- Surfaced each paper's email-use note, status, and relevance in the grouped paper panel.
- Added first-class university contacts with contact type, email, notes, linked email thread support, backend CRUD APIs, and frontend management on the University detail page.
- Linked manual and synced email records/threads to university contacts.
- Expanded IMAP matching to saved university contacts, university domains, professor emails, and extracted university emails while keeping IMAP/app-password flow as the main mail sync path.
- Updated inbound email workflow so university-only inbound messages can generate reply-needed tasks linked to the university.
- Redesigned the University detail page around scholarship programmes, professors, contacts, recent email threads, open tasks, deadlines, official links, funding notes, and supporting program/lab records.
- Redesigned the Professor detail page's Scholarship Programmes tab around per-opportunity contact stage, reply outcome, follow-up timing, related emails/documents, and quick outreach actions.
- Removed remaining visible "Application folder" wording from active UI/timeline text.

Verification:

- `go test ./...` passes.
- `npm run build` passes.
- Built preview route smoke check passed for `/universities`, `/universities/uni-sydney`, `/professors/prof-chen`, `/emails`, and `/mail-sync`.
