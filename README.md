# Ankor

Monorepo: Vite frontend (`apps/fe`) and Supabase / Edge Functions (`apps/be`).

## 1. Fresh clone

Requires **Node 24**, **pnpm 11** (`packageManager` in root `package.json`), and **Docker** (local Supabase).

```bash
corepack enable
pnpm install
pnpm config:render-local
```

That writes `apps/fe/.env.local` and `apps/be/supabase/.env`. Do not copy `.env.example` or edit generated `.env` files by hand.

### AI agents

Cursor is already wired: `AGENTS.md`, `.cursor/skills/`, and `.cursor/rules/`.

If you use Copilot, Claude Code, or another agent, point it at those same files (plus this README). It must be able to read the skills, rules, and `AGENTS.md` — not only `README.md`. Do not keep a weaker second copy of the config rules.

## 2. Local stack

Docker must be running. From the repo root, in three terminals:

```bash
pnpm supabase start
```

```bash
pnpm dev:functions
```

```bash
pnpm dev:fe
```

| What         | URL                    |
| ------------ | ---------------------- |
| App          | http://127.0.0.1:5173  |
| Supabase API | http://127.0.0.1:54321 |
| Studio       | http://127.0.0.1:54323 |
| Mailpit      | http://127.0.0.1:54324 |

Use `127.0.0.1`, not `localhost` (IPv6 mismatches on Windows). Optional DB reset: `pnpm supabase db reset` (destructive; applies migrations and seed).

If `pnpm supabase start` fails with a **collation version mismatch** (often after a Docker/Postgres image bump, and you see `Starting database from backup...`), drop the stale local volume and start clean:

```bash
pnpm supabase stop --no-backup
pnpm supabase start
```

That wipes local DB data. Re-apply seed with `pnpm supabase db reset` if you need it. Then `pnpm dev:functions`.

## 3. Update config

Source of truth is `scripts/config/`, not generated `.env` files.

1. Change `scripts/config/config.local.json`, `config.stand.json`, or `config.prod.json`.
2. Stand/prod secrets: copy `config.<profile>.secrets.example.json` to gitignored `config.<profile>.secrets.json` and fill values.
3. New env keys: add `{{dotted.path}}` in a `*.template` (and a `renderConfig(...)` call if it is a new output file).
4. Generate:

```bash
pnpm config:render-local
pnpm config:render-stand
pnpm config:render-prod
```

| Profile | Command                    | Writes                                                               |
| ------- | -------------------------- | -------------------------------------------------------------------- |
| local   | `pnpm config:render-local` | `apps/fe/.env.local`, `apps/be/supabase/.env`                        |
| stand   | `pnpm config:render-stand` | `apps/fe/.env.staging` (+ BE secrets file if secrets JSON exists)    |
| prod    | `pnpm config:render-prod`  | `apps/fe/.env.production` (+ BE secrets file if secrets JSON exists) |

## 4. End-to-end tests and agent browser

Requires Docker (same as local stack). This **resets the local database** onto a small tracked seed (`apps/be/supabase/seeds/e2e.sql`), not the gitignored dump used for daily development.

```bash
pnpm e2e:install
pnpm e2e
```

Leave the same stack running for Playwright MCP / agent sessions:

```bash
pnpm e2e:stack
```

Tear it down (Vite / functions Node processes + Supabase Docker):

```bash
pnpm e2e:stop
```

Then open `http://127.0.0.1:5173` (never `localhost`). Owner login: `admin@e2e.local` / `e2e-password-1!`.

| Script           | What it does                                               |
| ---------------- | ---------------------------------------------------------- |
| `pnpm e2e`       | Reset DB, start functions + Vite if needed, run Playwright |
| `pnpm e2e:ui`    | Same, headed Playwright UI                                 |
| `pnpm e2e:stack` | Reset DB and keep functions + Vite running                 |
| `pnpm e2e:stop`  | Stop Vite/functions processes and Supabase local           |
| `pnpm e2e:reset` | Reset DB onto the e2e seed only                            |

Skip the reset with `E2E_SKIP_RESET=1` when iterating on a spec against an already-seeded DB. Daily local seed is unchanged: `pnpm supabase db reset` still uses `config.toml`.
