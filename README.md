# Blog MERN Full-Stack Project

Thematic technical blog web application built with MongoDB, Express, React, and Node.js.

## Features and Scope

- User registration and login (JWT + bcrypt password hashing; registration always assigns `user` role)
- Roles: `user` (create/edit/delete own posts, comment, report comments, save posts) and `moderator` (review reported comments and hide comments with reason)
- Post categories, tags (normalized and capped at 5), keyword search (`escapeSearch`), sorting (`Newest` / `Popular`), and pagination
- Deduplicated view counter (`POST /posts/:id/view`) with 10-minute cooldown so `GET /posts/:id` stays read-only and page refreshes do not inflate views
- Personal saved posts list (duplicate bookmarks blocked by unique index with `409`)
- OpenAPI 3.0.0 specification at `server/conf/openapi.yaml` and Swagger UI at `/api-docs`

Out of scope for this release: image uploads, nested comment threads, SMTP email delivery, external OAuth 2.0 providers, and cloud deployment.

## Requirements and Verified Environment

Tested on **Linux (Ubuntu 26.04.1 LTS / WSL2)**; all commands also work on Linux, macOS, and Windows (PowerShell / Git Bash / WSL2).

- Node.js `22+` (verified on `v22.22.1`, npm `9.2.0`)
- Docker and Docker Compose (verified on Docker `29.10.0`, Docker Compose `v5.8.0`)
- MongoDB `7` (Docker image `mongo:7`)

Key package versions are pinned via `package-lock.json` (`express 5.3.0`, `mongoose 8.24.11`, `react 18.3.1`, `@reduxjs/toolkit 1.9.7`, `@mui/material 5.18.0`, `jest 30.5.2`).

## Configuration (Without Secrets)

Environment templates without real secrets are committed in the repository:

- `.env.example` — MongoDB Docker Compose variables and shared local settings
- `server/.env.example` — backend port, MongoDB connection, and JWT signing secret
- `client/.env.example` — backend API URL for the React app (`REACT_APP_API_URL`)

Real `.env` files are excluded via `.gitignore`. For quick local setup, both `compose.yaml` and `server/src/consts.js` / `client/src/axios.js` provide safe development defaults, so copying `.env` files is optional unless you want custom credentials or ports:

```bash
cp .env.example .env
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Main variables: `SERVER_PORT` (`4440`), `MONGO_INITDB_ROOT_USERNAME`, `MONGO_INITDB_ROOT_PASSWORD`, `MONGO_DB_NAME` (`devblog`), `JWT_SECRET`, `REACT_APP_API_URL` (`http://localhost:4440`). Do not commit real credentials or secrets.

## How to Run

Run all commands below from the **repository root directory**.

1. Clone the repository and enter the project root:
   ```bash
   git clone https://github.com/ai-244-vaulin/KR_web.git
   cd KR_web
   ```
2. Install workspace dependencies (`root`, `server`, `client`):
   ```bash
   npm install
   ```
3. Start the MongoDB 7 container (persists data in Docker volume `blog_mongo_data`):
   ```bash
   docker compose up -d
   ```
4. Create collections/indexes and load demo data (idempotent — safe to run multiple times):
   ```bash
   npm run seed
   ```
5. Start backend and frontend in development mode:
   ```bash
   npm run dev
   ```
6. Open in browser:
   - Frontend: http://localhost:3000
   - API docs (Swagger UI): http://localhost:4440/api-docs

### Stopping the Application

1. Press `Ctrl+C` in the terminal running `npm run dev`.
2. Stop the MongoDB container (preserves stored data in `blog_mongo_data`):
   ```bash
   docker compose down
   ```

> **Warning:** Running `docker compose down -v` permanently deletes the `blog_mongo_data` volume and all database records.

## Demo Accounts (after `npm run seed`)

| Role      | Email             | Password       |
| --------- | ----------------- | -------------- |
| Moderator | `mod@blog.local`  | `modpassword`  |
| User      | `alex@blog.local` | `userpassword` |
| User      | `dan@blog.local`  | `userpassword` |

## Tests

Run from the **repository root directory**:

Unit tests (helper functions, no database required):

```bash
npm run test:unit
```

API integration tests (requires running MongoDB, backend server, and seeded database):

```bash
npm run test:api
```

## Project Structure

- `client/` — React 18 SPA (Redux Toolkit, MUI 5, React Router)
- `server/` — Express 5 REST API, Mongoose 8 models, controllers, Jest tests, `conf/openapi.yaml`
- `docs/diagrams/` — architecture, UI, algorithm, and data diagrams (PlantUML `.md` sources and `.png` exports)
- `compose.yaml` — local MongoDB 7 service definition
- `Makefile` — shorthand targets (`make db`, `make seed`, `make dev`, `make test-unit`, `make test-api`, `make db-stop`)
