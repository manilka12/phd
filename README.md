# PhD Scholarship Command Center

Local-first desktop command center for PhD scholarship applications.

## Stack

- Desktop shell: Wails
- Backend: Go
- Frontend: React + Vite + TypeScript
- UI: Tailwind CSS with shadcn-style local components
- Database: SQLite
- File vault: normal local folders
- Packaging target: Windows `.exe`

## Current Slice

This repository starts with:

- Wails-compatible Go app entrypoints
- SQLite migrations for the core data model
- Application Folder, University, Professor, Dashboard, Settings, Vault, Backup, search, and list services
- SQLite migrations covering the core schema plus spec-gap columns for scholarships, tasks, source evidence, folder documents, timelines, and prompt templates
- React app shell with sidebar navigation and routed global search
- Dashboard, Application Folders, Folder Detail, University, Professor, Documents, Search, Settings, and database-backed list screens for Programs, Labs, Papers, Emails, Scholarships, Tasks, Research Map, and Prompt Library
- University and Professor manual add flows plus JSON import preview flows for folders and professors
- Local dev fallback data when the Wails bridge is not available

## Run

Frontend-only development:

```powershell
cd frontend
npm install
npm run dev
```

Built asset preview:

```powershell
cd frontend
npm run build
npm run preview:local
```

Full desktop app requires Go and Wails on PATH:

```powershell
go install github.com/wailsapp/wails/v2/cmd/wails@latest
wails dev
```

Build Windows executable:

```powershell
wails build
```


## Validation Performed

```powershell
cd frontend
npm run build
```

The frontend TypeScript and Vite production build pass. Backend Go formatting was applied and the SQLite migration SQL was validated against Python SQLite. A full `go test ./...` requires external Go module downloads for Wails, UUID, and modernc SQLite; those modules could not be fetched in the offline execution environment.
