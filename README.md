# Blog MERN Full-Stack Project

Simple blog web application built with MongoDB, Express, React, and Node.js.

## Features

- User registration and login (JWT + bcrypt password hashing)
- Roles: `user` (create/edit/delete own posts, comment, report comments, save posts) and `moderator` (review reported comments and hide comments with reason)
- Post categories, tags, keyword search, sorting (`Newest` / `Popular`), and pagination
- Deduplicated view counter (`POST /posts/:id/view`) with cooldown so page refreshes do not spam view counts
- Personal saved posts list (duplicate bookmarks blocked with `409`)
- OpenAPI documentation at `/api-docs`

## Requirements

- Node.js 22+
- Docker and Docker Compose (for running MongoDB 7)

## How to Run

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start MongoDB container:
   ```bash
   docker compose up -d
   ```
3. Load demo data (safe to run multiple times):
   ```bash
   npm run seed
   ```
4. Start backend and frontend:
   ```bash
   npm run dev
   ```
5. Open in browser:
   - Frontend: http://localhost:3000
   - API docs: http://localhost:4440/api-docs

Stop MongoDB container:

```bash
docker compose down
```

## Demo Accounts (after seed)

| Role      | Email             | Password       |
| --------- | ----------------- | -------------- |
| Moderator | `mod@blog.local`  | `modpassword`  |
| User      | `alex@blog.local` | `userpassword` |
| User      | `dan@blog.local`  | `userpassword` |

## Tests

Unit tests (helper functions, no DB required):

```bash
npm run test:unit
```

API integration tests (requires running server + seeded DB):

```bash
npm run test:api
```
