# PhD Application CRM

A desktop app I built to help manage and track PhD applications and academic outreach. 

When applying for PhDs, I found myself getting lost in spreadsheets trying to track which professors I emailed, what papers I read, and when I needed to follow up. I built this tool to act as a local command center to keep all of that organized in one place, without relying on cloud services.

## Tech Stack
- **Go / Wails:** For the desktop shell and backend
- **React + TypeScript:** Frontend UI (using Tailwind CSS)
- **SQLite:** Local database

## What it does
- **Outreach tracking:** Keeps track of professors, contact stages, and email threads. It automatically calculates when you need to send a follow-up email.
- **Mail sync:** Hooks into IMAP to fetch emails, groups them into logical threads, and matches inbound emails to the right university or professor.
- **Paper library:** Lets you manage and summarize research papers and link them to specific professors you are reaching out to.
- **Local-first:** Everything (database, documents, PDFs) is stored securely on your local machine.

## Running locally

If you just want to run the frontend UI:
```bash
cd frontend
npm install
npm run dev
```

To run the full desktop app (requires Go and Wails to be installed):
```bash
wails dev
```

To build the executable:
```bash
wails build
```
