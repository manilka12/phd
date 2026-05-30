# PhD Command Center Fix Report

## Implemented

- Fixed database migration defects:
  - Removed duplicate `orcid_work_id` column from publications.
  - Removed duplicate `updated_at` column from tasks.
- Made Add / Import functional for:
  - Programs
  - Labs
  - Scholarships
  - Papers
- Added backend create/update/delete methods for Programs, Labs, Scholarships.
- Added delete support for Universities, Professors, Application Folders, Programs, Labs, Scholarships, Papers, Documents, and Tasks.
- Changed Application Folder delete from archive-only behavior to hard delete with safe cleanup/unlinking of dependent rows.
- Removed separate sidebar pages/routes for CV Versions, SOP Versions, Proposals, and Emails.
- Kept Documents as the single document vault view, with document type selection and program binding.
- Program detail page now shows program-bound documents grouped as CV, SOP, Research Proposal, and Other. Clicking a document opens the stored file path.
- Application folder document creation now writes the linked `programId` when a folder is attached to a program.
- Added Mail Sync page with Gmail API OAuth configuration and Gmail IMAP configuration.
- Added IMAP pull scaffold in Go using the standard library:
  - Connects to IMAP over TLS.
  - Searches messages from/to saved professor email addresses.
  - Imports matched message headers into local email tables.
  - Links imported messages to the professor and the professor’s primary folder when available.
- Removed old fake email UI from the sidebar and application folder detail page.
- Updated search routing for email records to point to Mail Sync instead of removed `/emails` route.

## Verification

- Frontend build passed:
  - `npm run build`
- Wails CLI was present and executable:
  - version `v2.12.0`
- Full Go/Wails build could not be completed inside this sandbox because required Go modules were not cached and network access to `proxy.golang.org` was blocked.

## Notes on uploaded tools

- `wails- cli.zip` is useful because it provides the Wails CLI executable.
- It does not include the Go module dependency cache, so it cannot fully solve offline Go build/testing by itself.
- For future offline builds, include either a populated Go module cache/vendor directory or allow network access to download modules.
