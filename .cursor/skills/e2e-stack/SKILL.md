---
name: e2e-stack
description: >-
  Starts and uses the local e2e stack (fresh Supabase seed, edge functions, Vite)
  and Playwright MCP against http://127.0.0.1:5173. Use when running Playwright,
  writing or debugging e2e tests, driving the Ankor UI in a browser, or when the
  user mentions e2e, Playwright MCP, or agent browser sessions.
---

# E2E stack

## Before using the app in a browser

1. Docker must be running.
2. Env files must already exist (`pnpm config:render-local`). Do not edit generated `.env` files.
3. Start the stack:

```bash
pnpm e2e:stack
```

That **resets the local Supabase database** onto `apps/be/supabase/seeds/e2e.sql`, then serves functions and Vite. Do not reset while the user is using their daily local data unless they asked.

If the stack is already up from `pnpm e2e:stack` or `pnpm e2e`, reuse it. Do not start a second Vite/functions pair on the same ports.

Tear down Vite/`dev:functions` Node processes and Supabase Docker:

```bash
pnpm e2e:stop
```

## URLs and login

Use `127.0.0.1`, never `localhost`.

| What         | URL                           |
| ------------ | ----------------------------- |
| App          | http://127.0.0.1:5173         |
| Sign-in      | http://127.0.0.1:5173/sign-in |
| Supabase API | http://127.0.0.1:54321        |

Owner account (from `e2e/fixtures/e2eOwner.ts`):

- email: `admin@e2e.local`
- password: `e2e-password-1!`

Coach account (from `e2e/fixtures/e2eCoach.ts`, seeded in `e2e.sql`):

- email: `coach@e2e.local`
- password: `e2e-password-1!`

After sign-in an owner lands on `/` (home / workout entry). A coach lands on `/` with Team Snapshot.

## Playwright MCP

Project MCP server is `playwright` in `.cursor/mcp.json`. Navigate to `http://127.0.0.1:5173`, snapshot, then click/type. Prefer accessibility names (`Email Address`, `Password`, `Log In`).

## Scripted tests

```bash
pnpm e2e:install
pnpm e2e
```

`pnpm e2e` also resets the database unless `E2E_SKIP_RESET=1`. Specs live in `e2e/tests/`. Keep workers at 1; tests share one database.
