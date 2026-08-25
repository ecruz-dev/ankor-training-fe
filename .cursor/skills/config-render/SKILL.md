---
name: config-render
description: >-
  Ankor env and deploy settings live in scripts/config JSON plus templates;
  generated .env files must not be edited by hand. Use when adding or changing
  environment variables, Vite env, Supabase function secrets, INVITE_REDIRECT_URL,
  VITE_*, EMAIL_*, RESEND_*, SMTP_*, ANKOR_*, local/stand/prod configuration,
  scripts/config, or any apps/fe/.env* or apps/be/supabase/.env* file.
---

# Config render

Source of truth is `scripts/config/`, not generated env files.

## Do

1. Put values in the profile JSON (`config.local.json`, `config.stand.json`, `config.prod.json`).
2. Secrets for stand/prod go in gitignored `config.<profile>.secrets.json` (copy the `.example` file).
3. Map JSON paths to env keys in a `*.template` (`{{dotted.path}}`).
4. Run `pnpm config:render-local`, `pnpm config:render-stand`, or `pnpm config:render-prod`.
5. Compose repeated URLs in JSON (`"origin": "{{supabase.url}}"`) instead of duplicating literals in templates.

## Do not

- Edit `apps/fe/.env*`, `apps/be/supabase/.env`, or `apps/be/supabase/.env.*.secrets` as the way to change config.
- Add a second env mechanism (dotenv in app code, extra `.env.example` with live values, hard-coded URLs).
- Put service-role keys or Resend keys in tracked JSON.

## Profiles

| Profile | Command                    | Writes                                                                |
| ------- | -------------------------- | --------------------------------------------------------------------- |
| local   | `pnpm config:render-local` | `apps/fe/.env.local`, `apps/be/supabase/.env`                         |
| stand   | `pnpm config:render-stand` | `apps/fe/.env.staging`, and BE secrets file if secrets JSON exists    |
| prod    | `pnpm config:render-prod`  | `apps/fe/.env.production`, and BE secrets file if secrets JSON exists |

`fe.origin` is the site origin **without** a path. Invite code appends `/activate` and other routes onto `INVITE_REDIRECT_URL`.

New output: add a template, add a `renderConfig(...)` call in the profile script, re-render.
