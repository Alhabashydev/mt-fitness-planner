# MT Fitness Planner

A complete full-stack fitness workout planner foundation built with React, Vite, TypeScript, Tailwind CSS, Express, Prisma, PostgreSQL, JWT auth, and the MT Black premium design system.

## What is included

- User registration, login, JWT auth, protected routes, private user data
- Workout plans, workout days, exercises, builder flow, duplication, template-to-plan copy
- Workout templates with seed data and filters
- Mobile-first Gym Mode with touch-friendly set tracking and rest timer
- Exercise Library and Form Video Library with video placeholders
- Workout history and session persistence
- Weight tracker with Recharts
- Body measurements tracker
- Personal records page and simple PR creation from completed sessions
- Import/export workout structure by JSON and share code
- Friends/groups foundation with roles, invites, activity, and leaderboard endpoints
- PostgreSQL schema using Prisma ORM
- Zod validation on API inputs
- Ownership checks so users cannot access other users' private data
- Seed data for demo user, 30+ exercises, templates, demo plan, weight entries, and history

## Tech stack

### Frontend
- React + Vite + TypeScript
- Tailwind CSS via the Vite plugin
- React Router
- TanStack Query
- React Hook Form + Zod
- Axios
- Framer Motion
- lucide-react
- Recharts
- react-hot-toast

### Backend
- Node.js + Express + TypeScript
- PostgreSQL
- Prisma ORM
- JWT authentication
- bcrypt password hashing
- Zod backend validation
- REST API

## Quick start

### 1. Install dependencies

```bash
npm run install:all
```

### 2. Start PostgreSQL

Using Docker:

```bash
docker compose up -d
```

Or create your own PostgreSQL database and update `server/.env`.

### 3. Configure backend environment

Copy the example file:

```bash
cp server/.env.example server/.env
```

Default Docker database URL:

```env
DATABASE_URL="postgresql://mtfit:mtfit_password@localhost:5432/mtfit?schema=public"
JWT_SECRET="change-this-super-secret-key"
JWT_EXPIRES_IN="7d"
PORT=4000
CLIENT_URL="http://localhost:5173"
```

### 4. Run Prisma migration and seed data

```bash
npm run db:migrate
npm run db:seed
```

### 5. Run the app

```bash
npm run dev
```

Frontend: `http://localhost:5173`  
Backend: `http://localhost:4000`

## Demo account

```txt
Email: demo@mtfit.local
Password: Demo123!
```

## API routes

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Users
- `GET /api/users/me`
- `PUT /api/users/me`

### Workout Plans
- `GET /api/workout-plans`
- `POST /api/workout-plans`
- `GET /api/workout-plans/:id`
- `PUT /api/workout-plans/:id`
- `DELETE /api/workout-plans/:id`
- `POST /api/workout-plans/:id/duplicate`

### Workout Days
- `POST /api/workout-plans/:id/days`
- `PUT /api/workout-days/:id`
- `DELETE /api/workout-days/:id`
- `POST /api/workout-days/:id/exercises`
- `PUT /api/workout-exercises/:id`
- `DELETE /api/workout-exercises/:id`

### Exercises
- `GET /api/exercises`
- `GET /api/exercises/:id`
- `POST /api/exercises/:id/favorite`
- `DELETE /api/exercises/:id/favorite`

### Templates
- `GET /api/templates`
- `GET /api/templates/:id`
- `POST /api/templates/:id/use`

### Workout Sessions
- `POST /api/workout-sessions/start`
- `PUT /api/workout-sessions/:id`
- `POST /api/workout-sessions/:id/finish`
- `GET /api/workout-history`

### Weight
- `GET /api/weight`
- `POST /api/weight`
- `PUT /api/weight/:id`
- `DELETE /api/weight/:id`

### Measurements
- `GET /api/measurements`
- `POST /api/measurements`
- `PUT /api/measurements/:id`
- `DELETE /api/measurements/:id`

### Personal Records
- `GET /api/personal-records`

### Import / Export
- `POST /api/import/workout-code`
- `POST /api/import/workout-json`
- `GET /api/export/workout/:id/code`
- `GET /api/export/workout/:id/json`

### Groups
- `GET /api/groups`
- `POST /api/groups`
- `GET /api/groups/:id`
- `POST /api/groups/:id/invite`
- `POST /api/groups/:id/join`
- `GET /api/groups/:id/leaderboard`

## How to edit exercises

Edit `server/prisma/seed.ts` and update the `exerciseSeed` array. Then run:

```bash
npm run db:seed
```

The seed script uses `upsert`, so you can safely add or update exercises by name.

## How to edit workout templates

Edit the `templateSeed` array inside `server/prisma/seed.ts`. Template exercises reference exercise names, so make sure the exercise exists in `exerciseSeed` first.

## Import / export rules

Exported workout data only includes structure:

- Plan name
- Goal
- Difficulty
- Description
- Days
- Exercises
- Default sets/reps/rest
- Public notes

It never exports private data:

- Workout history
- Body weight
- Personal records
- Private notes
- Friend/group data
- User stats

## Deployment notes

For production later:

1. Use a managed PostgreSQL database.
2. Set a strong `JWT_SECRET`.
3. Set `CLIENT_URL` to your real frontend domain.
4. Build frontend with `npm run build --prefix client`.
5. Build backend with `npm run build --prefix server`.
6. Run Prisma migrations on the production database.
7. Serve the backend behind HTTPS and a reverse proxy.
8. Add refresh tokens or secure cookies if you want stronger long-term auth.

## Design system notes

The app uses MT Black style:

- Deep black backgrounds
- Off-white text
- Compact pill buttons
- Subtle borders and glass cards
- Minimal grey
- Mobile-first gym mode
- Low animation cost to avoid lag
