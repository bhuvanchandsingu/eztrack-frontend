# EZTrack

A responsive candidate and recruiter workspace that makes every stage of an application visible.

**Stack:** React, TypeScript, Vite, CSS, and Lucide icons. This is a standalone frontend with working browser-local workflows.

## Features

- Candidate and recruiter preview modes with different navigation and actions.
- Dashboard with application counts, current phase distribution, interviews, and notifications.
- Searchable job catalog, work-arrangement and employment filters, saved jobs, and role details.
- Recruiter job creation and editing with a configurable sequence of 2–8 unique hiring phases.
- Candidate applications, duplicate-application prevention, and individual phase timelines.
- Recruiter phase updates, offer state, application closure, and candidate withdrawal.
- Interview calendar, scheduling, overlap validation, and cancellation.
- Application conversations and reusable recruiter message templates.
- Editable profiles, CSV application export, JSON workspace export, and reset controls.
- Browser-local persistence, form validation, keyboard-friendly dialogs, and responsive navigation.

## Quick preview with Python

The ZIP includes a tested production build in `dist/`. You can view it without installing Node dependencies. From this project folder:

```powershell
py -m http.server 8001 --directory dist
```

Open **http://localhost:8001**. On Windows, `START_PREVIEW.bat` runs the same command. On macOS/Linux, use `python3` instead of `py`.

Python only serves the static preview. The application source is React and TypeScript. Open the preview over HTTP rather than double-clicking `index.html`.

## Develop the source

Use Node.js 22.12 or newer. In this folder:

```bash
npm ci
npm run dev
```

Open the address Vite prints. To verify and build:

```bash
npm test
npm run build
npm run preview
```

## Try the complete workflow

1. Start in Candidate view and open Find opportunities.
2. Open Design Systems Intern, choose Apply for this role, and submit an introduction.
3. The new application opens with its own phase timeline. Refresh to see that it remains saved.
4. Switch to Recruiter view, open Candidates, and select the new application.
5. Add a candidate update and move the application to Portfolio review.
6. Schedule a future interview. Try an overlapping time to see the validation message.
7. Send a message, insert a template, and switch back to Candidate view to review the same data.
8. Use My profile to export the workspace or restore the fictional sample.

## Source structure

```text
src/
  App.tsx       Pages, navigation, forms, and interface interactions
  domain.ts     Types, seed data, and workflow rules
  ui.tsx        Reusable interface components and persistence helpers
  styles.css    Responsive visual system and project-specific styles
  main.tsx      React entry point
tests/
  domain.test.ts
public/         Static assets where used
dist/           Included compiled preview; recreated by npm run build
docs/
  PROJECT_ORIGIN.md
  VALIDATION.md
```

`domain.ts` keeps the important rules separately testable. `useStore()` in `ui.tsx` saves state to localStorage and reports storage failures. Hash-based navigation works on a static host without a server rewrite rule.

## Data and demo scope

All initial people, jobs/items, messages, and events are fictional sample data. Updates remain in the current browser and origin. Preview role/student switching is a demonstration tool, not authentication. No backend API, shared database, real-time synchronization, external identity verification, email delivery, or Python business logic is included.

The project provides real frontend state changes rather than remote services. A backend can later replace the local state adapter without redesigning the screens. Browser storage is limited; photo-heavy workspaces may reach the browser quota, in which case a visible warning explains that the latest changes were not persisted.

Fonts optionally load DM Sans and Manrope from Google Fonts. System-font fallbacks keep the interface usable offline. Icons are supplied by `lucide-react`; marketplace product illustrations, where present, are local SVG source assets.

## Project origin and authorship

See [PROJECT_ORIGIN.md](docs/PROJECT_ORIGIN.md). This code was prepared with Codex assistance. Record your own changes and use the actual implementation dates when presenting the project.

