---
inclusion: always
---

# Architecture

## Request flow

```
Browser
  │
  └─ GET /api/count      (on load)
  └─ POST /api/increment (on button click)
       │
       │  (dev: Vite proxy at localhost:5173 forwards /api/* to :8080)
       │  (prod: reverse proxy or same origin required)
       │
       ▼
  Go HTTP server (:8080)
       │
       ├─ corsMiddleware  — sets CORS headers, handles OPTIONS preflight
       ├─ getCounter      — locks mutex, encodes {"count": N}, unlocks
       └─ increment       — locks mutex, counter++, encodes {"count": N}, unlocks
```

## State model

The counter is a single `int` global variable in the Go process, guarded by a
`sync.Mutex`. There is no database, no file, no cache — state is lost on restart.
This is intentional for a demo; persistence would require adding a store.

## CORS

The backend sets `Access-Control-Allow-Origin: *` on every response via
`corsMiddleware`. This is acceptable for a local demo. For production use, restrict
to the actual frontend origin.

The Vite dev proxy means CORS headers are not exercised during development —
the browser sees requests going to the same origin (localhost:5173).

## Frontend state

The React component holds two pieces of state:
- `count: number | null` — `null` until the initial fetch resolves, then the live value.
- `error: string | null` — set when any fetch fails.

There is no client-side cache or optimistic update — every increment waits for the
server response before updating the display.

## No build pipeline integration

There is no CI, no Docker setup, and no production deployment config. Both services
are started manually for local development.
