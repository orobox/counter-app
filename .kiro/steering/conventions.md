---
inclusion: always
---

# Conventions

## Frontend (React / TypeScript)

- Functional components only — no class components.
- State via `useState`; side effects via `useEffect`. No extra state library.
- Fetch API directly in components — no axios or other HTTP libraries.
- All API response shapes must have an explicit TypeScript type or inline type annotation.
- TypeScript strict mode is on — no `any`, no suppression comments without explanation.
- CSS: plain `.css` files co-located with components. No CSS-in-JS, no Tailwind.
- No linter rule overrides (`// eslint-disable`) without an inline comment explaining why.

## Backend (Go)

- stdlib only — no third-party router, middleware framework, or ORM.
- CORS lives in a single `corsMiddleware` wrapper function; don't inline headers in handlers.
- Shared mutable state protected by `sync.Mutex`. Lock as briefly as possible — copy the
  value out before unlocking, then write the response outside the lock.
- Handler functions are thin: validate method, acquire lock, mutate, respond.
- JSON responses use `json.NewEncoder(w).Encode(...)` — not `fmt.Fprintf`.
- Error responses use `http.Error(w, msg, statusCode)`.
- `log.Fatal` is acceptable in `main()` for startup failures only.

## Git

- Commit messages: imperative mood, present tense ("Add CORS middleware", not "Added").
- One logical change per commit.
- Never commit build artifacts (`bin/`, `dist/`, `node_modules/`).
