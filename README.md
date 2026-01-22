# My Task Board

A simple task management application built with Angular and NestJS. Users can sign up, manage multiple boards, and organize tasks across status columns with drag-and-drop.

## Stack

- Front-end: Angular (standalone components) + SCSS + Angular CDK drag-and-drop
- Back-end: NestJS + Prisma
- Database: PostgreSQL
- Auth: JWT (Access + Refresh tokens)

## Features

- Sign up / Sign in (JWT access + refresh tokens)
- Default board created on registration with 4 tasks
- Multiple boards, switch via sidebar or `/board/:boardId`
- Set default board
- Edit board name/description
- Edit task name/description/icon/status
- Delete tasks with confirmation
- Add new task instantly (no dialog)
- Drag-and-drop tasks between columns (To Do, In Progress, Completed, Won't Do)

## Run with Docker

```bash
docker compose up --build
```

- WEB: `http://localhost:3000/`
- DB: `localhost:5432`

## Run locally (without Docker)

1. Install dependencies

```bash
npm install
```

2. Set environment variables

```bash
export DATABASE_URL="postgres://taskboard:taskboard@localhost:5432/taskboard"
export JWT_ACCESS_SECRET="taskboard_access_secret"
export JWT_REFRESH_SECRET="taskboard_refresh_secret"
```

3. Run migrations and seed data

```bash
npx prisma migrate deploy
npx prisma db seed
```

4. Start the API

```bash
npx nx serve api
```

5. Start the web app

```bash
npx nx serve web
```

## Seeded Demo User

```text
email: demo@taskboard.dev
password: Password123!
```

## Useful Endpoints

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`
- `GET /api/boards`
- `GET /api/boards/:id`
- `POST /api/boards`
- `PUT /api/boards/:id`
- `POST /api/boards/:boardId/tasks`
- `PUT /api/tasks/:id`
- `DELETE /api/tasks/:id`

## Notes

- The API uses Prisma migrations in `prisma/migrations`.
- The Angular app uses the API base URL `http://localhost:3000/api`.
