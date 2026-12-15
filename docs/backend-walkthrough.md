# Go Backend Walkthrough

## go.mod

```go
module counter-app

go 1.26
```

`go.mod` does two things: it names the module and declares the minimum Go version.

The module name (`counter-app`) is the import path prefix for all packages in this project. For a published project it would be a URL like `github.com/you/counter-app`. Any subfolder can be imported using that prefix — `counter-app/utils`, for example.

The Go version tells the compiler which language features and standard library APIs are safe to use. When you add external dependencies with `go get`, their names and versions are also written here.

Every Go project needs exactly one `go.mod` at its root. A monorepo can have multiple modules, each with its own `go.mod`, independently versioned and built.

## Package and imports

```go
package main

import (
    "encoding/json"
    "log"
    "net/http"
    "sync"
)
```

Every Go file declares a package. `main` is special — it is the entry point package, and only a file in `package main` can be compiled into an executable.

The imports are all from the standard library:

| Package | Purpose |
|---|---|
| `encoding/json` | Encode Go values as JSON and decode JSON into Go values |
| `log` | Print timestamped messages to the terminal |
| `net/http` | HTTP server, request and response types |
| `sync` | Concurrency primitives — we use `Mutex` |

## Global variables

```go
var (
    mu      sync.Mutex
    counter int
)
```

`counter` lives at the top level so every request handler shares the same value. HTTP requests arrive concurrently — two can run at the same time on different goroutines. Without protection, two increments could both read `0`, both write `1`, and you'd lose a count. `mu` is a mutex (mutual exclusion lock) that ensures only one goroutine reads or writes `counter` at a time.

## corsMiddleware

```go
func corsMiddleware(next http.HandlerFunc) http.HandlerFunc {
    return func(w http.ResponseWriter, r *http.Request) {
        w.Header().Set("Access-Control-Allow-Origin", "*")
        w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
        if r.Method == http.MethodOptions {
            w.WriteHeader(http.StatusNoContent)
            return
        }
        next(w, r)
    }
}
```

This is middleware: a function that wraps another function to add behaviour around it. The parameter `next` is the real handler. The function returns a new handler that:

1. Adds CORS headers so a browser on `localhost:5173` can call an API on `localhost:8080` without being blocked.
2. Handles the browser's preflight `OPTIONS` request. Before a cross-origin `POST`, the browser asks "is this allowed?" by sending `OPTIONS`. We reply 204 and return early without calling the real handler.
3. Calls `next(w, r)` to run the real handler once CORS is settled.

The `*` in `Allow-Origin` permits any origin. That is fine for local development; in production you would restrict it to specific domains.

## Request handler parameters: `w` and `r`

Every handler takes `http.ResponseWriter` and `*http.Request`.

`w` is the response writer — you write into it and that becomes the HTTP response sent back to the browser.

`r` is a pointer to the incoming request struct. The `*` means it is a memory address, not a copy. `http.Request` holds the URL, headers, body and more; copying it on every request would be wasteful. The standard library creates the struct internally, takes its address with `&`, and passes the pointer to your handler. `http.ResponseWriter` is an interface, which already holds an internal reference, so it does not need a `*`.

## http.HandlerFunc and structural typing

`http.HandlerFunc` is defined in the standard library as:

```go
type HandlerFunc func(ResponseWriter, *Request)
```

It is a named function type. Any function whose signature matches `func(http.ResponseWriter, *http.Request)` automatically satisfies it — you do not write any declaration to say so. Go uses structural typing: if the shape fits, it fits.

When you write `corsMiddleware(getCounter)`, Go sees that `corsMiddleware` expects an `http.HandlerFunc`, checks that `getCounter`'s signature matches, and silently converts it. `http.HandlerFunc` also satisfies the `http.Handler` interface because the standard library adds a `ServeHTTP` method to it, which lets it be passed to `ListenAndServe`.

## getCounter

```go
func getCounter(w http.ResponseWriter, r *http.Request) {
    mu.Lock()
    defer mu.Unlock()
    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(map[string]int{"count": counter})
}
```

`mu.Lock()` acquires the mutex — no other goroutine can pass its own `Lock()` until we call `Unlock()`.

`defer mu.Unlock()` schedules the unlock to run when the function returns, no matter how it returns. `defer` is Go's way of saying "run this last, always." It prevents forgetting to unlock.

`json.NewEncoder(w).Encode(...)` writes JSON directly into the response. `map[string]int{"count": counter}` is a Go map literal — it produces `{"count": 5}` or whatever the current value is.

## increment

```go
func increment(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodPost {
        http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
        return
    }
    mu.Lock()
    counter++
    val := counter
    mu.Unlock()
    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(map[string]int{"count": val})
}
```

The method check rejects anything that is not a `POST` with a 405 error.

After locking, we increment and copy the new value into `val` before unlocking. We copy first because we do not want to hold the lock while writing the response — the lock is only needed for the mutation itself. `:=` is Go's short variable declaration: it declares `val` and assigns it in one line, inferring the type (`int`) from the right-hand side.

## main

```go
func main() {
    mux := http.NewServeMux()
    mux.HandleFunc("/api/count", corsMiddleware(getCounter))
    mux.HandleFunc("/api/increment", corsMiddleware(increment))

    log.Println("Backend listening on :8080")
    log.Fatal(http.ListenAndServe(":8080", mux))
}
```

`mux` is the router — it maps URL paths to handlers. `corsMiddleware(getCounter)` calls the middleware function with `getCounter` as `next`, returning a new handler with CORS baked in.

`http.ListenAndServe` starts the server and blocks forever. It only returns on error, so `log.Fatal` prints the error and exits with a non-zero code.

For small-to-medium projects `http.NewServeMux()` is the right choice. Go 1.22 added method-based routing and path parameters to the standard mux directly. For larger APIs that need middleware chaining or route groups, [Chi](https://github.com/go-chi/chi) and [Gin](https://github.com/gin-gonic/gin) are the common alternatives.

## Full request flow

```
Browser clicks Increment
  → POST /api/increment (from :5173)
  → Vite proxy forwards to :8080
  → corsMiddleware checks/adds CORS headers
  → increment() locks mutex, counter++, copies value, unlocks
  → JSON {"count": N} written to response
  → React updates the number on screen
```
