
# Implementation status - 2026-05-30

## Completed

- Phase 1 confusing UI fixes are implemented and verified.
- Phase 2 workflow correctness is implemented and verified.
- Removed the old frontend/backend status-to-next-action fallback paths from active create/edit flows; generated next action now comes from backend workflow rules after save unless a manual override is explicitly set.

## Phase 3 started

- IMAP sync now fetches and stores real message bodies, snippets, mailbox labels, provider message IDs, provider thread IDs, In-Reply-To, and References metadata.
- Synced IMAP messages are grouped into existing threads where provider message/reference metadata or normalized subject context matches.
- Inbound synced mail still triggers reply-needed workflow tasks.
- Paper detail now supports editing notes and summary fields directly: main idea, why relevant, methods/data, what to mention in email, and possible research gap.
- Paper read statuses are now workflow statuses: To read, Reading, Summarized, Use in email, Not relevant.
- Paper status and Use in email updates refresh related scholarship programme workflow and can trigger first-email drafting tasks.

## Phase 4 completed

- Scholarship Programme papers are grouped by professor and show the email-use note/relevance/status inside the command-center detail view.
- University contacts are first-class records with type, email, notes, linked email thread support, backend CRUD APIs, and frontend management.
- Manual and synced email records/threads can link to university contacts.
- IMAP matching now uses saved university contacts, university domains, professor emails, and extracted university emails; IMAP/app-password is the main mail sync path, not Gmail API OAuth.
- University-only inbound email can generate reply-needed tasks linked to the university.
- University detail is redesigned around scholarship programmes, professors, contacts, recent email threads, open tasks, deadlines, official links, funding notes, and supporting programme/lab records.
- Professor detail is redesigned around per-opportunity outreach, contact stage, reply outcome, follow-up timing, related email/document actions, and quick outcome controls.
- Remaining visible "Application folder" UI/timeline wording has been removed from active screens.

## Remaining

- No required PLAN.md implementation items remain.
- Optional future work only: add deeper Gmail API OAuth integration if it becomes explicitly required later.

# 1. Main product decision

## Use one main object: **Scholarship Programme / Opportunity**

Rename **Applications** to something like:

* **Scholarship Programmes**

So the structure should be:

```text
Dashboard = overview
Scholarship Programme = main working file
University = research database
Professor = contact/research database
Tasks = all actions
Emails = all conversations
Papers = research library
Documents = CV/SOP/proposal files
```

---

# 3. Rename “Application Folder”

Current name **Application Folder** is confusing.

Use:

```text
Scholarship Programme
```


The title should not be the university name.

Current code problem: `buildFolderTitle()` prioritizes university name first. That is why the detail page shows things like **test uni 1** as the main title.

Change title priority to:

```text
Scholarship programme name
→ PhD programme name
→ Professor + research topic
→ University
```

Example title:

```text
Fully Funded PhD in Information Systems — University of X
```

Not:

```text
University of X
```

---

# 4. Remove separate “Programs” and “Scholarships” from sidebar

For your use case, sidebar should not show both:

```text
Programs
Scholarships
```

This feels duplicated because a programme without funding is not useful for you.

Recommended sidebar:

```text
WORK
Dashboard
Scholarship Programmes
Tasks

RESEARCH
Universities
Professors
Papers

MATERIALS
Documents
Emails
CV Versions
SOP Versions
Proposals
```

keep Labs hidden inside university/professor pages 
Backend can still keep `programs` and `scholarships`, but UI should expose them as fields inside **Scholarship Programme**, not as separate main workflows.

---

# 5. New Scholarship Programme required fields

Do not auto-create useless tasks just to fill every field.

Instead, define **minimum required data** for a scholarship programme to become usable.

Required basics:

1. **Scholarship/programme name**
2. **University**
3. **Funding status**

   * fully funded
   * stipend available
   * tuition waiver only
   * supervisor/project funded
   * external scholarship required
   * unknown
4. **Deadline**
5. **Official URL / source**
6. **At least one professor**
7. **Professor email**
8. **Research topic / fit note**
9. **At least one related paper before sending email**

Optional / later:

* CV
* SOP
* proposal
* transcripts
* recommendation letters
* application portal account
* interview notes

CV/SOP/proposal should **not** be required at the beginning. They should unlock only after a positive reply or official application stage.

---

# 6. Next Action should be real, not status text

Current code has static mappings:

* frontend: `getNextActionForFolderStatus`
* backend: `suggestedNextAction`

This is too weak.

Next action should be calculated from actual missing data, open tasks, emails, and stage.

Example rules:

## If no university

```text
Next action: Add university
```

## If no professor

```text
Next action: Add at least one professor
```

## If professor has no email

```text
Next action: Add professor email
```

## If no papers linked

```text
Next action: Add related papers by selected professor
```

## If papers exist but not read

```text
Next action: Read and summarize paper
```

## If papers are reviewed but no email sent

```text
Next action: Draft/send first email to professor
```

## If first email sent

```text
Next action: Waiting for reply
```

## If 14 days passed with no reply

```text
Next action: Send follow-up 1
```

## If follow-up 1 sent and 7 days passed

```text
Next action: Send follow-up 2
```

## If reply received

```text
Next action: Reply to professor email
```

## If user marks positive

```text
Next action: Prepare requested documents
```

## If user marks rejected

```text
Next action: Close scholarship programme
```

So **next action should come from workflow rules + task state**, not from a manually selected application status.

---

# 7. Replace checklist with Action Roadmap

The current checklist is confusing because it mixes current requirements, future requirements, and irrelevant document tasks.

Replace it with a small **Action Roadmap** inside each Scholarship Programme.

Show actions like this:

```text
Available now
- Add professor
- Add professor email
- Add related papers
- Read and summarize paper
- Send first email

Waiting
- Waiting for professor reply

Locked for later
- Write CV version
- Write SOP
- Write proposal
- Submit official application
```

Locked actions should be greyed out with reason:

```text
Write SOP — locked until positive professor reply
Prepare proposal — locked until professor asks for proposal
Submit official application — locked until funding/application route is confirmed
```

This matches your idea: show future actions, but do not generate all tasks blindly.

---

# 8. Task automation should be conditional

Do not auto-generate every task when creating a scholarship programme.

Use trigger-based tasks.

## On creating scholarship programme

Only create tasks if missing important basics:

* Add university, if missing
* Add professor, if missing
* Add deadline, if missing
* Add funding/source URL, if missing

Better: these can be shown as setup blockers, not normal tasks.

## When professor is added

Create:

```text
Add/read professor papers
```

## When paper is added

Create:

```text
Read and summarize paper
```

## When paper is marked reviewed/use in email

Create:

```text
Draft first email to professor
```

## When first email is marked sent

Create:

```text
Waiting for reply
```

and schedule:

```text
Follow-up 1 due in 14 days
```

## If follow-up 1 sent

Schedule:

```text
Follow-up 2 due in 7 days
```

## If follow-up 2 sent

Schedule:

```text
Final wait / close as no response
```

## If reply received

Create:

```text
Reply to professor
```

Then user marks outcome:

* positive
* rejected
* neutral
* asked for CV
* asked for proposal
* meeting suggested
* no funding
* not accepting students

## If positive / asked CV / asked proposal

Then create:

* Adapt CV for this professor/programme
* Write SOP
* Write research proposal
* Prepare meeting notes
* Prepare official application documents

## If rejected

Close the scholarship programme or mark as rejected.

---

# 9. Professor outreach must move away from global professor status

Current code stores:

```text
professor.outreachStatus
```

That is wrong for your workflow.

A professor can be:

* not contacted for one scholarship programme
* waiting reply for another
* positive for another
* rejected for another

So outreach status should live in the relationship between:

```text
Scholarship Programme + Professor
```

Current table:

```text
folder_professors
```

should be extended into something like:

```text
opportunity_professors
```

Fields needed:

* opportunity_id
* professor_id
* role
* outreach_stage
* latest_outcome
* first_email_sent_at
* follow_up_1_sent_at
* follow_up_2_sent_at
* next_follow_up_due_at
* reply_received_at
* rejection_reason
* positive_reason / requested_documents
* notes
* linked_email_thread_id

Professor profile should still exist, but it should show outreach per opportunity.

Example professor page:

```text
Professor: Dr. X

Scholarship Programme A
Status: Waiting reply
Next: Follow-up due May 31

Scholarship Programme B
Status: Positive reply
Next: Prepare CV
```

Do not rely on one professor-level dropdown.

---

# 10. Professor status dropdown should be redesigned

Current dropdown has mixed meanings:

```text
Not contacted
Email drafted
First email sent
Waiting reply
Follow-up 1 due
Follow-up 1 sent
Positive reply
Asked for CV
Asked for proposal
Rejected politely
No funding
No response
Closed
```

This mixes:

* stages
* tasks
* outcomes
* rejection reasons

Replace with separate controls.

## Contact stage

```text
Not contacted
Drafting email
First email sent
Waiting reply
Follow-up 1 sent
Follow-up 2 sent
Reply received
Closed
```

## Reply outcome

```text
Positive
Asked for CV
Asked for proposal
Meeting suggested
Rejected
No funding
Not accepting students
No response
Neutral / needs reply
```

## Rejection reason

```text
No funding
Not accepting students
Research fit not suitable
Position already filled
Profile not suitable
Requires official application first
Deadline passed
No response after follow-ups
Other
```

These should be easy buttons inside professor/opportunity page, not hidden only in add/edit modal.

---

# 11. Email workflow changes

Current email system has serious UX issues from the screenshots and code.

## Problems

1. Imported email body is missing.
2. IMAP sync fetches headers only.
3. Import note appears as message body/visible content.
4. Email thread page shows subject and metadata, not useful conversation text.
5. Recent email dropdown opens folder/professor, not the actual thread.
6. University-side emails are not first-class.
7. Email thread grouping is guessed by professor + folder + subject.

## Required changes

### Fetch and store email body

IMAP should fetch:

* text/plain body
* fallback text/html stripped to text
* snippet

Do not store only headers.

### Hide sync/import note

This should not appear in the conversation UI:

```text
Imported from IMAP by professor email match
```

Move it to internal metadata or source/debug section.

### Store real thread identifiers

Add:

* provider_thread_id
* provider_message_id
* in_reply_to
* references
* mailbox
* labels

Do not rely only on normalized subject.

### Add university contacts

University page should support:

* admissions email
* graduate school email
* department email
* scholarship office email
* programme coordinator email

These should be trackable just like professor emails.

### Email reply should trigger workflow

When an inbound email arrives:

```text
Create task: Reply to professor/university email
```

Then user manually marks outcome:

```text
positive / rejected / asked CV / no funding / meeting suggested
```

---

# 12. Paper workflow changes

You already have a paper detail page and `userNotes`, but the workflow is incomplete.

Needed:

1. Paper detail page should allow editing notes directly.
2. Add paper summary fields:

   * main idea
   * why relevant
   * methods/data
   * what to mention in email
   * possible research gap
3. Read status should drive next action:

   * To read
   * Reading
   * Summarized
   * Use in email
   * Not relevant
4. Scholarship Programme should show papers grouped by professor.
5. Next action should become:

   * “Read and summarize paper”
   * then “Use selected paper in professor email”

---

# 13. Task board redesign

Current task board is too large and mostly empty.

## Main Tasks page

Show compact summary at top:

```text
Overdue | Today | This Week | Waiting | Done
```

Then below it show an **All Tasks table**.

Columns:

* title
* priority
* due date
* linked scholarship programme
* professor
* university
* type
* status
* actions

Allow sorting by:

* priority
* due date
* deadline
* professor
* university
* status

## Task board should be compact

The big board should not dominate the page. Clicking a board section should open the filtered list.

## Task cards need actions

Each task needs:

* mark done
* edit
* reschedule
* open related scholarship programme
* open professor
* open email thread
* delete in menu, not big visible button

## Backend missing task update

Current backend has:

```text
CreateTask
DeleteTask
ListTasks
```

But no update.

Add:

```text
UpdateTask
CompleteTask
RescheduleTask
```

---

# 14. Task data model changes

Current task model only properly supports:

```text
folderId
professorId
```

But your tasks need to relate to many things.

Add or expose:

* opportunity_id / scholarship_programme_id
* university_id
* professor_id
* paper_id
* document_id
* email_thread_id
* action_key
* generated_by_rule
* locked_until_stage
* due_rule
* completed_at
* cancelled_reason

Current migrations already added:

```text
related_university_id
related_paper_id
related_document_id
```

But models/API/UI are not using them. Expose and use them.

---

# 15. Application / Scholarship Programme page redesign

The main detail page should be redesigned around workflow, not static details.

Recommended layout:

## Header

* Scholarship Programme title
* University
* funding badge
* deadline badge
* status
* fit score
* main professor
* quick actions

## Next action card

Clickable.

Example:

```text
Next action: Read and summarize 2 papers by Prof. X
[Open papers]
```

## Action Roadmap

Current / waiting / locked future actions.

## Professor outreach panel

For each professor:

```text
Prof. X
Email: added
Papers: 3 linked, 1 summarized
Email stage: Waiting reply
Next follow-up: May 31
[Mark reply received] [Send follow-up] [Mark positive] [Mark rejected]
```

## Papers panel

Grouped by professor.

## Email thread panel

Show conversation thread directly.

## Tasks panel

Compact current tasks only.

## Documents panel

Only show CV/SOP/proposal when stage unlocks them.

---

# 16. University page redesign

Current university page feels empty/boring because it shows generic cards and large blank areas.

Add useful sections:

1. **Scholarship Programmes at this university**
2. **Professors**
3. **University contacts**
4. **Recent emails**
5. **Deadlines**
6. **Official links**
7. **Funding notes**
8. **Open tasks related to this university**

The university page should not feel like the main workflow. It should be a research database page.

Add **Contacts / Emails** section:

```text
Graduate admissions: email
Scholarship office: email
Department contact: email
Programme coordinator: email
```

Each contact should link to email threads.

The current “Email matches” card should become clickable email thread cards.

---

# 17. Fix visible UI bugs from screenshots

## Professor page

* Broken avatar image appears.
* Add image fallback with initials.
* Add `onError` fallback for remote/local images.
* Do not show broken image icon.

## Application page

* “Transparent checklist” text is visible. Remove it.
* Next action is static and confusing. Make it clickable.
* There are duplicate **Professor** buttons in code.
* Checklist click logic is based on label text matching. Replace with typed actions.

## Emails page

* Email body missing.
* Import note shown as visible message.
* Message card should show real body/snippet.
* Add “Reply needed” task when inbound message arrives.

## Programs page

* Recent email popup blocks the page.
* Popup should be smaller or a right drawer.
* Clicking an email update should open the email thread, not programme/folder.

## Task page

* Task board too large.
* Empty columns waste space.
* Task cards too large.
* Delete button too prominent.
* No edit/mark done.
* No sortable all-task list.

## University page

* Large cover area feels empty.
* Big repeated add buttons compete with content.
* Programme/scholarship buttons confuse workflow.
* Add university contacts and recent email activity.

## Sidebar

* Programs and Scholarships are duplicated conceptually.
* Hide/merge them into Scholarship Programmes.

---

# 18. Backend changes summary

## Rename or introduce main entity

Best practical option:

* keep `application_folders` table internally for now
* rename UI/model language to `ScholarshipProgramme` or `Opportunity`
* add fields to support funding/programme directly

Add fields:

```text
programme_name
funding_type
funding_status
funding_coverage
stipend_amount
tuition_coverage
official_url
application_url
funding_url
eligibility
source_url
source_verified
```

Then old `program_id` and `scholarship_id` become optional supporting links, not required user concepts.

## Add opportunity-professor workflow

Extend `folder_professors`:

```text
outreach_stage
latest_outcome
first_email_sent_at
follow_up_1_due_at
follow_up_1_sent_at
follow_up_2_due_at
follow_up_2_sent_at
reply_received_at
rejection_reason
positive_notes
email_thread_id
```

## Add workflow/action engine

Replace static next-action maps with a backend service:

```text
ComputeNextAction(opportunity)
```

It should inspect:

* required fields
* linked professors
* papers
* read status
* email state
* open tasks
* deadlines
* reply outcome
* document readiness

## Add task template rules

Add table:

```text
task_templates
```

Fields:

```text
action_key
title
trigger_event
condition
due_offset_days
entity_scope
locked_until
```

## Add generated task tracking

Tasks need:

```text
generated_by_rule
action_key
locked
completed_at
source_event_id
```

## Add update APIs

Need:

```text
UpdateTask
CompleteTask
UpdateOutreachStage
MarkProfessorReply
MarkOpportunityPositive
MarkOpportunityRejected
UpdatePublicationNotes
UpdatePaperReadStatus
```

## Add university contacts table

```text
university_contacts
```

Fields:

```text
university_id
label
email
contact_type
notes
```

## Improve email sync

* Fetch body, not only headers.
* Store provider thread IDs.
* Store import notes as metadata.
* Link messages to opportunity, professor, university contact.
* Generate reply tasks for inbound messages.

---

# 19. Recommended final workflow

This is the workflow that best matches how you described using the app:

```text
1. Add Scholarship Programme
2. Add university
3. Add deadline and funding/source details
4. Add professor
5. Add professor email
6. Add professor papers
7. Read and summarize papers
8. Draft/send first email
9. Wait 14 days
10. If no reply: follow-up 1
11. Wait 7 days
12. If no reply: follow-up 2
13. If reply received: create “Reply to email” task
14. User marks outcome
15. If rejected: close programme with reason
16. If positive: generate CV/SOP/proposal/meeting/application tasks
17. Continue official application tracking
```

---

# 20. Implementation priority

## Phase 1 — fix confusing UI fast

1. Rename Applications to Scholarship Programmes.
2. Hide Programs and Scholarships from sidebar.
3. Make title use scholarship/programme name, not university.
4. Remove “Transparent checklist”.
5. Fix broken avatars.
6. Make task board compact.
7. Add task edit/mark done.
8. Hide email import notes from message body.

## Phase 2 — workflow correctness

1. Add opportunity-professor outreach table fields.
2. Move outreach status out of global professor record.
3. Add workflow-based next action.
4. Add conditional task generation.
5. Add follow-up scheduling rules.

## Phase 3 — email and paper workflow

1. Fetch real email body.
2. Link email threads to opportunity/professor/university contact.
3. Add reply-needed tasks.
4. Add editable paper notes and summaries.
5. Make paper read status drive next actions.

## Phase 4 — full redesign

1. Redesign Scholarship Programme detail page as command center.
2. Redesign University page with contacts/emails/opportunities.
3. Redesign Professor page with per-opportunity outreach.
4. Add Action Roadmap with available/waiting/locked actions.

Final recommendation: **yes, use one user-facing “Scholarship Programme” workflow. Keep Universities, Professors, Tasks, Papers, Emails, and Documents as separate index pages. Remove the user-facing split between Programs and Scholarships. Treat CV/SOP/proposal as conditional actions only after positive opportunity or official application stage.**
