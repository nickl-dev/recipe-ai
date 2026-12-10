# Recipe AI

Enter ingredients and options, get a structured recipe from an LLM. Save favorites, view history.

## Stack

- **Client:** React, TypeScript, Vite, Redux Toolkit (RTK Query), Tailwind, shadcn/ui
- **Server:** Node, Express, TypeScript
- **DB:** Postgres on Supabase
- **AI:** Anthropic API (server-side only)

## Structure

```
auth/
├── apps/
    ├── client/   # Vite + React (:5173)
    └── server/   # Express (:3000)
```

## Setup

```bash
cp .env.example .env    # fill in keys
npm install
```

Run the SQL in `supabase/schema.sql` in the Supabase SQL editor.

## Env vars

| Var                         | Purpose                                     |
| --------------------------- | ------------------------------------------- |
| `ANTHROPIC_API_KEY`         | Anthropic API key                           |
| `ANTHROPIC_MODEL`           | Model name                                  |
| `SUPABASE_URL`              | Supabase project URL                        |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only. Never expose to the client.    |
| `PORT`                      | Server port (default 3000)                  |
| `CLIENT_ORIGIN`             | CORS origin (default http://localhost:5173) |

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
| POST   | `/api/recipes/generate` | Generate a recipe  |
| GET    | `/api/recipes`          | List saved recipes |
| POST   | `/api/recipes`          | Save a recipe      |
| DELETE | `/api/recipes/`         | Delete a recipe    |
