---
inclusion: always
---

# Project: counter-app

A Kiro Crew demo project. React + Vite + TypeScript frontend, Go stdlib backend.
No database — counter state is in-memory.

## Key facts

- **Repo**: https://github.com/orobox/counter-app (branch: `main`)
- **Backend port**: 8080
- **Frontend dev port**: 5173
- **Go module name**: `counter-app`
- **Go binary**: `go run .` from `backend/`, or `go build -o ../bin/server .`
- **Frontend dev**: `npm run dev` from `frontend/`

## Vite proxy

In dev, Vite proxies `/api/*` → `http://localhost:8080` via `server.proxy` in
`frontend/vite.config.ts`. The frontend always uses relative API URLs — never
hardcoded `localhost:8080` in frontend code.

## Project root

The repo lives at `$PROJECTS/counter-app` (`$PROJECTS` is defined in `~/.bashrc`
as `/home/binko/Syncthing/Projects/kirocrew-projects`).
