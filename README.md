# PhD Application CRM

A highly structured, local-first Customer Relationship Management (CRM) and command center designed specifically for managing PhD scholarship applications, academic outreach, and research materials.

Built with **Go**, **React**, **TypeScript**, and **Wails**, this desktop application provides a private, secure, and fast environment to track universities, professors, emails, tasks, and research papers without relying on cloud-based tracking tools.

## Architecture & Tech Stack

- **Desktop Framework:** [Wails](https://wails.io/) (Go-based lightweight alternative to Electron)
- **Backend:** Go (Golang)
- **Frontend:** React + Vite + TypeScript
- **Styling:** Tailwind CSS with a shadcn-style component architecture
- **Database:** SQLite (Local-first, no cloud dependency)
- **Storage:** Local file vault for documents and PDFs
- **Target:** Standalone Windows `.exe`

## Key Features

- **Comprehensive Outreach CRM:** Track professors, contact stages, email threads, reply outcomes, and automated follow-up scheduling.
- **Workflow Automation:** Automatically generates specific tasks based on the current state of a scholarship programme or professor outreach (e.g., drafting first emails, preparing documents upon positive replies).
- **Integrated Mail Sync:** Fetches IMAP emails, groups them into logical threads, extracts plain text/HTML snippets, and automatically matches inbound emails to university contacts and professors to generate reply tasks.
- **Research Library:** Manage and summarize academic papers. Link papers to specific professors or scholarship opportunities.
- **Local-First Privacy:** All sensitive data, emails, and documents are stored locally via SQLite and standard file folders. No third-party servers.

## Development Setup

### Prerequisites
- Node.js & npm
- Go 1.20+
- Wails CLI

### Frontend-Only Development
Run the React frontend independently with fallback data:
```bash
cd frontend
npm install
npm run dev
```

### Full Desktop Application
Run the complete application utilizing the Go backend bridge:
```bash
go install github.com/wailsapp/wails/v2/cmd/wails@latest
wails dev
```

### Build for Production (Windows `.exe`)
```bash
wails build
```

## License

This project is open-source. Please refer to the repository files for specific licensing details.
