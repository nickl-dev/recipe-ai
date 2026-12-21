# Recipe AI

Enter ingredients and options, get a structured recipe from an LLM. Save favorites, view history.

## Stack

- **Client:** React, TypeScript, Vite, Redux Toolkit, Tailwind, shadcn/ui
- **Server:** Node, Express, TypeScript
- **DB:** Postgres on Supabase
- **AI:** Groq API (server-side only)

## Structure

```
auth/
├── apps/
    ├── client/   # Vite + React (:5173)
    └── server/   # Express (:3000)
```

## Setup

```bash
npm install
cd apps/server
cp .env.example .env    # fill in keys
```

Run the SQL in `supabase/schema.sql` in the Supabase SQL editor.

## Env vars

| Var                         | Purpose                                     |
| --------------------------- | ------------------------------------------- |
| `GROQ_API_KEY`              | Groq API key                                |
| `GROQ_MODEL`                | Model name                                  |
| `SESSION_SECRET`            | Server-only. Never expose to the client.    |
| `DATABASE_URL`              | Connect to db                               |
| `PORT`                      | Server port (default 3000)                  |
| `CLIENT_ORIGIN`             | CORS origin (default http://localhost:5173) |
| `SUPABASE_URL`              | Supabase project URL                        |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only. Never expose to the client.    |
| `CRON_SECRET`               | Server-only. Never expose to the client.    |

## Run

```bash
npm run dev
```

- Client: http://localhost:5173
- Server: http://localhost:3000

The client proxies `/api` to the server in development.

## API

| Method | Path                    | Description        |
| ------ | ----------------------- | ------------------ |
| GET    | `/api/health`           | Health check       |
| POST   | `/api/auth/register`    | Create account     |
| POST   | `/api/auth/login`       | Log in             |
| POST   | `/api/auth/logout`      | Log out            |
| GET    | `/api/auth/me`          | Current user       |
| PATCH  | `/api/profile`          | Update name        |
| DELETE | `/api/profile`          | Delete account     |
| POST   | `/api/profile/avatar`   | Add avatar         |
| POST   | `/api/recipes/generate` | Generate a recipe  |
| GET    | `/api/recipes`          | List saved recipes |
| POST   | `/api/recipes`          | Save a recipe      |
| DELETE | `/api/recipes`          | Delete a recipe    |
