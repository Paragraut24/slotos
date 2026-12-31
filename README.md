# SlotOS 🕹️

**Find the hour when everyone is free.**

SlotOS is a retro pixel art scheduler for student teams. Put lectures and labs on a Monday to Saturday grid, then explore shared meeting windows with a visible fatigue score. It runs in your browser without an account or server.

## Start a session

1. Add your team of 2 to 6 people.
2. Paint each person's busy hours on the 8 AM to 7 PM grid. Mark lectures and labs separately.
3. Open **Insights** to compare free windows, fatigue scores and nearly free slots.
4. Share the schedule with a link or export a calendar invite.

The **Almost Free** view shows windows with one conflict. Try **Make Optional** to see how a possible change affects the team.

## Run locally

```bash
git clone https://github.com/Paragraut24/slotos.git
cd slotos
npm install
npm run dev
```

Open the local URL printed by Vite. Use `npm run build`, `npm run typecheck` and `npm test` to check changes.

## Features

| Feature | What it does |
| --- | --- |
| Weekly grid | Paint lecture and lab blocks, copy a day, and undo or redo edits. |
| Ranked windows | Compare common free time and a 0–100 fatigue and stamina score. |
| Share and export | Send a compressed schedule URL or download an `.ics` calendar file. |
| Timetable import | Paste text for offline parsing or import a screenshot using a user supplied Gemini API key. |

Schedules are saved in browser storage. The optional AI import uses a key held in the current browser session. Review imported blocks before sharing the result.

## Built with

React 19, TypeScript, Vite, Tailwind CSS, `pixel-retroui`, `motion`, `lz-string` and `@google/genai`.

[Planning and design notes](plan/README.md) · [Scheduling logic](plan/SCHEDULING_ENGINE.md)
