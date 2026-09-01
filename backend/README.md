# Social Network — Backend

Go backend, feature-based architecture with a layered structure inside each feature.

```
Request → Handler → Service → Repository → SQLite
```

- **handler.go** — HTTP in/out (decode requests, write responses). No SQL, no rules.
- **service.go** — business logic (validation, permissions).
- **repository.go** — the only layer that touches the database.
- **model.go** — structs for the feature.
- **router.go** — the feature's single entry point: wires its layers and mounts routes.

## Layout

```
backend/
├── main.go                  # startup: connect DB, run migrations, serve
├── server.go                # central router — one RegisterRoutes line per feature
├── internal/                # one package per feature
│   ├── auth/
│   ├── users/
│   ├── groups/              # reference implementation — copy this structure
│   ├── posts/
│   ├── chat/
│   └── notifications/
└── pkg/                     # shared code (import from internal/*, not each other)
    ├── db/sqlite/           # shared SQLite connection
    ├── db/migrations/       # golang-migrate SQL files + runner (embedded)
    └── httputil/            # JSON/error response helpers
```

## Running

```sh
go run ./backend            # serves on :8080
DB_PATH=/tmp/x.db PORT=3000 go run ./backend
```

Migrations in `pkg/db/migrations/sqlite/` run automatically at startup.
Add new ones with the golang-migrate CLI (`migrate create -ext sql -dir ...`).

## Adding an endpoint

1. Add the struct to your feature's `model.go`.
2. Add the SQL to `repository.go`, the logic to `service.go`, the HTTP glue to `handler.go`.
3. Mount the route in your feature's `router.go`.

No changes to `main.go` or `server.go` are needed — your feature is already registered.

## Health check

```sh
curl localhost:8080/api/health
```
