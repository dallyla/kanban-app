# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Full-stack Kanban board app. Frontend: React 19 + Vite. Backend: Express 5 + SQLite (better-sqlite3).

## Commands

```bash
npm install          # Install dependencies
npm run dev          # Start Vite frontend (port 5173)
npm run server       # Start Express backend (port 3001)
npm run build        # Production build
npm run lint         # ESLint
npm run preview      # Preview production build
```

**Local development requires two terminals** — one for the backend server, one for the frontend dev server.

## Architecture

### Frontend (`src/`)
- `App.jsx` — Root layout: sidebar + main content area (KanbanBoard or Dashboard)
- `context/ThemeContext.jsx` — Light/dark theme via React context, persisted to localStorage
- `hooks/useApi.js` — Fetch wrapper for all API calls to `http://localhost:3001/api`
- `components/Board/` — KanbanBoard (state & logic), Column (drag-drop), TaskCard, AddTaskModal
- `components/Dashboard/` — Analytics view with task stats and weekly activity
- `components/Layout/Sidebar.jsx` — Navigation + theme toggle
- `index.css` — All styling (~1300 lines), uses CSS variables for theming

### Backend (`server/`)
- `server.cjs` — Express app setup, mounts routes under `/api`
- `db.cjs` — SQLite initialization, seeds default columns (To Do, In Progress, In Review, Done)
- `routes/tasks.cjs` — Task CRUD + `/stats` endpoint + `/move` patch
- `routes/columns.cjs` — Column CRUD + `/reorder/batch` bulk reorder

### Database Schema
- **columns**: `id, title, position, color, created_at`
- **tasks**: `id, title, description, priority (low/medium/high), column_id, position, created_at, completed_at`
- Foreign key cascade: deleting a column deletes its tasks
- `completed_at` is set automatically when a task is moved to the "Done" column

### Key Behaviors
- Task stats (dashboard) come from `GET /api/tasks/stats` — includes completion rate, weekly activity, priority breakdown
- Drag-and-drop is handled entirely in the frontend (Column.jsx); the backend only receives the final move via `PATCH /api/tasks/:id/move`
