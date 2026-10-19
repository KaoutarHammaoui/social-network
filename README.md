# Social Network

A full-stack social networking application for creating posts, connecting with people, joining groups, and communicating in real time. The frontend is built with Next.js and React; a Go HTTP API handles application data, authentication, uploads, and WebSocket connections. SQLite stores application data locally.

## Features

- Account registration, login, profiles, and follow relationships
- Social feed with public and private posts, images, and comments
- Groups with membership, posts, comments, events, and group chat
- Direct messaging and real-time notifications
- SQLite persistence and local image uploads

## Tech Stack

| Area | Technologies |
| --- | --- |
| Frontend | Next.js 16, React 19, JavaScript, CSS Modules |
| Backend | Go 1.24+, `net/http`, REST-style API handlers |
| Data | SQLite (`go-sqlite3`), automatic schema migrations |
| Real time | WebSockets |
| Development/deployment | Docker Compose or local Node.js and Go processes |

## Project Layout

```text
.
├── backend/
│   ├── internal/       # API features: users, posts, groups, chat, etc.
│   ├── pkg/            # Database, storage, and shared utilities
│   ├── server/         # HTTP routes and middleware wiring
│   └── main.go         # Backend entry point
├── frontend/
│   ├── src/app/        # Next.js routes and pages
│   ├── src/components/ # UI components
│   └── src/lib/         # API clients and frontend utilities
└── compose.yaml
```

## Requirements

For Docker:

- Docker Engine and the Docker Compose plugin

For running without Docker:

- Go 1.24 or newer
- Node.js 22 or newer and npm
- A C compiler (such as GCC), required by the SQLite Go driver

## Run with Docker

From the repository root:

```bash
docker compose up --build
```

Open the app at <http://localhost:3000>. The backend is available at <http://localhost:8080>, and its health endpoint is <http://localhost:8080/api/health>.

Stop the services with `Ctrl+C`, or run `docker compose down` from the repository root. Compose stores the SQLite database and uploaded images in named volumes, so they remain available when the containers are recreated. To remove those volumes and their data as well, use `docker compose down --volumes`.

## Run without Docker

Run each service in a separate terminal from the repository root.

1. Start the backend:

	```bash
	cd backend
	go run .
	```

	On startup, the backend creates the SQLite database and applies migrations. Running it from `backend/` is important because the migration files are loaded relative to that directory. The default database path is `backend/pkg/db/social.db`; uploaded images are stored under `backend/uploads/`.

2. Install frontend dependencies and start Next.js:

	```bash
	cd frontend
	npm ci
	INTERNAL_API_URL=http://localhost:8080 npm run dev
	```

3. Open <http://localhost:3000>. The frontend calls the backend on port `8080`; keep both processes running while using the app.

To stop local development, press `Ctrl+C` in each terminal. The local database and uploaded images remain in `backend/pkg/db/` and `backend/uploads/`.

