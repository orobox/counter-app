# counter-app — Agent Instructions

A minimal full-stack counter app built as a Kiro Crew demo.
React (Vite + TypeScript) frontend, Go stdlib backend, no database.

## Repo layout

```
counter-app/
├── backend/        # Go HTTP server
│   ├── main.go
│   └── go.mod
├── frontend/       # React + Vite + TypeScript
│   ├── src/
│   │   ├── App.tsx       # single component, all UI logic
│   │   └── main.tsx      # React entry point
│   ├── package.json
│   └── vite.config.ts
└── docs/
    └── backend-walkthrough.md
```

## Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React 19, Vite 8, TypeScript 6      |
| Backend  | Go 1.26, stdlib only (`net/http`)   |
| Build    | `tsc` + Vite for frontend, `go build` for backend |

## Running locally

**Backend** (port 8080):
```sh
cd backend
go run .
```

**Frontend** (port 5173):
```sh
cd frontend
npm install   # first time only
npm run dev
```

Vite proxies `/api/*` to `http://localhost:8080` in dev, so the frontend
uses relative URLs with no CORS issues during development.

## API

| Method | Path              | Description                           |
|--------|-------------------|---------------------------------------|
| GET    | `/api/count`      | Returns `{"count": N}`                |
| POST   | `/api/increment`  | Increments counter, returns `{"count": N}` |

The counter is in-memory and resets on server restart — there is no persistence layer.

## Build

```sh
# frontend production build
cd frontend && npm run build

# backend binary
cd backend && go build -o ../bin/server .
```

## Conventions

- **Frontend**: functional components only, hooks for state, no class components.
  Fetch calls go directly in `useEffect` or event handlers — no extra fetch library.
- **Backend**: no third-party router or framework. Use `net/http`, `sync.Mutex` for
  shared state, and thin handler functions. Keep CORS in a middleware wrapper.
- **Types**: TypeScript strict mode is on. All API response shapes must be typed.
- **Style**: no linter overrides without a comment explaining why.

## Tests

No test suite yet. When adding tests:
- Frontend: Vitest + React Testing Library
- Backend: Go standard `testing` package, table-driven tests
