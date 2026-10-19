# Social Network

A full-stack social networking application built with Go for the backend and Next.js for the frontend, using SQLite as the database and Docker for containerization.

## Overview

This project allows users to:

- create an account and log in
- manage their profile and avatar image
- follow and unfollow other users
- publish posts in the main feed
- comment on publications
- join groups and interact with group content
- chat in real time
- receive notifications

## Tech Stack

- Backend: Go 1.24
- Frontend: Next.js 16 + React 19
- Database: SQLite
- Real-time communication: WebSockets (chat and notifications)
- Containerization: Docker + Docker Compose

## Project Structure

```text
social-network/
├── backend/                # Go API and business logic
│   ├── internal/           # modules (users, posts, comments, groups, chat, notifications)
│   ├── pkg/                # utilities and database access
│   ├── server/             # HTTP server setup
│   ├── main.go             # backend entry point
│   ├── go.mod              # Go dependencies
│   └── Dockerfile
├── frontend/               # Next.js application
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── next.config.mjs
│   └── Dockerfile
├── compose.yaml            # Docker orchestration
├── .gitignore
└── README.md
```

## Main Features

### Authentication and Profiles
- user registration
- login / logout
- current user profile retrieval
- profile and avatar updates
- user search and social relationship management

### Posts and Comments
- creation of posts in the feed# Social Network

A full-stack social networking application built with Go for the backend and Next.js for the frontend, using SQLite as the database and Docker for containerization.

## Overview

This project allows users to:

- create an account and log in
- manage their profile and avatar image
- follow and unfollow other users
- publish posts in the main feed
- comment on publications
- join groups and interact with group content
- chat in real time
- receive notifications

## Tech Stack

- Backend: Go 1.24
- Frontend: Next.js 16 + React 19
- Database: SQLite
- Real-time communication: WebSockets (chat and notifications)
- Containerization: Docker + Docker Compose

## Project Structure

```text
social-network/
├── backend/                # Go API and business logic
│   ├── internal/           # modules (users, posts, comments, groups, chat, notifications)
│   ├── pkg/                # utilities and database access
│   ├── server/             # HTTP server setup
│   ├── main.go             # backend entry point
│   ├── go.mod              # Go dependencies
│   └── Dockerfile
├── frontend/               # Next.js application
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── next.config.mjs
│   └── Dockerfile
├── compose.yaml            # Docker orchestration
├── .gitignore
└── README.md
```

## Main Features

### Authentication and Profiles
- user registration
- login / logout
- current user profile retrieval
- profile and avatar updates
- user search and social relationship management

### Posts and Comments
- creation of posts in the feed
- post list with media support
- comments associated with each post

### Groups
- group creation and management
- join / leave groups
- group-specific content
- events and interactions inside groups

### Chat and Notifications
- real-time messaging through WebSockets
- live notifications for important actions
- connected user session management

## Prerequisites

Before starting the project, make sure you have installed:

- Docker
- Docker Compose
- Go 1.24+
- Node.js 20+
- npm
## Quick Start with Docker

From the project root:

```bash
docker compose up --build
```

Then open:

- Frontend: http://localhost:3000
- Backend API: http://localhost:8080

The Docker volumes are configdownloadured to persist SQLite data and uploaded files.

## Development Setup

### Backend

```bash
cd backend
go run main.go
```

By default, the server listens on port 8080.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend is available at:

```text
http://localhost:3000
```

## Environment Variables

### Backend
The backend uses simple environment variables with defaults:

- `DB_PATH`: SQLite database path (`./pkg/db/social.db` by default)
- `PORT`: server listening port (`8080` by default)

### Frontend
The frontend is configured to call the internal API in Docker via `INTERNAL_API_URL`.

## Validation

### Backend tests

```bash
cd backend
go test ./...
```

### Frontend lint

```bash
cd frontend
npm run lint
```

## API Entry Points

The backend exposes several main modules:

- Authentication: `/api/auth/*`
- Users: `/api/users/*`
- Posts: `/api/posts/*`
- Comments: `/api/comments/*`
- Groups: `/api/groups/*`
- Chat: `/api/chat/*`
- Notifications: `/api/notifications/*`

## Notes

- Uploaded media are stored in the `backend/uploads` directory and the associated Docker volume.
- The SQLite database is created automatically at startup if it does not already exist.
- Migrations are executed when the backend starts.

## Authors

github :
- https://github.com/oumaimatlh
- https://github.com/Karima-Hanani
- https://github.com/KaoutarHammaoui/
-https://github.com/Meriimeryam

- post list with media support
- comments associated with each post

### Groups
- group creation and management
- join / leave groups
- group-specific content
- events and interactions inside groups

### Chat and Notifications
- real-time messaging through WebSockets
- live notifications for important actions
- connected user session management

## Prerequisites

Before starting the project, make sure you have installed:

- Docker
- Docker Compose
- Go 1.24+
- Node.js 20+
- npm
## Quick Start with Docker

From the project root:

```bash
docker compose up --build
```

Then open:

- Frontend: http://localhost:3000
- Backend API: http://localhost:8080

The Docker volumes are configdownloadured to persist SQLite data and uploaded files.

## Development Setup

### Backend

```bash
cd backend
go run main.go
```

By default, the server listens on port 8080.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend is available at:

```text
http://localhost:3000
```

## Environment Variables

### Backend
The backend uses simple environment variables with defaults:

- `DB_PATH`: SQLite database path (`./pkg/db/social.db` by default)
- `PORT`: server listening port (`8080` by default)

### Frontend
The frontend is configured to call the internal API in Docker via `INTERNAL_API_URL`.

## Validation

### Backend tests

```bash
cd backend
go test ./...
```

### Frontend lint

```bash
cd frontend
npm run lint
```

## API Entry Points

The backend exposes several main modules:

- Authentication: `/api/auth/*`
- Users: `/api/users/*`
- Posts: `/api/posts/*`
- Comments: `/api/comments/*`
- Groups: `/api/groups/*`
- Chat: `/api/chat/*`
- Notifications: `/api/notifications/*`

## Notes

- Uploaded media are stored in the `backend/uploads` directory and the associated Docker volume.
- The SQLite database is created automatically at startup if it does not already exist.
- Migrations are executed when the backend starts.

## Authors

github :
- https://github.com/oumaimatlh
- https://github.com/Karima-Hanani
- https://github.com/KaoutarHammaoui/
- https://github.com/Meriimeryam
