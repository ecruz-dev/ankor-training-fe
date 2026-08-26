# AGENTS.md — Ankor

Read a skill when the task matches it — not before every change.

| When                                                                                          | Skill                                          |
| --------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| Adding a type, helper, hook, module, or package; or a second way to do something that exists  | **reuse-existing**                             |
| Writing or reviewing `.ts` / `.tsx`                                                           | **typescript-style** (mandatory, not optional) |
| Growing or splitting `.ts` / `.tsx` modules (React, backend, e2e, packages)                   | **module-conventions** as well                 |
| Env vars, Vite/Supabase secrets, `.env` files, or `scripts/config/`                           | **config-render**                              |
| Playwright, e2e tests, Playwright MCP, or driving the local app in a browser                  | **e2e-stack**                                  |

File-scoped rules in `.cursor/rules/` attach by glob (`package-json.mdc`, `react-components.mdc`, `generated-env.mdc`, `config-json.mdc`). `package-json.mdc`, `react-components.mdc`, **reuse-existing**, and **module-conventions** are repo-agnostic.

## Hard rules

- Adding a workspace package, or a dependency to any package, needs explicit confirmation first.
- Do not edit generated env files. Change `scripts/config/` JSON and templates, then run `pnpm config:render-<profile>`.

## Other AI tools

If Copilot, Claude Code, or another agent runner is added, copy the skill table and hard rules into that tool’s instruction file. Do not keep a weaker second copy of **config-render**.

## General guidance

- Keep changes focused; avoid unrelated refactors. Extracting or moving the one symbol this task needs to reuse is in scope — see **reuse-existing**.
- Match existing naming, structure, and abstractions in the area you are editing.
- New and touched code follows **typescript-style**; do not rewrite an unrelated file to satisfy it.
- Add tests when they cover meaningful behavior; skip trivial assertions.
- Format with the root Prettier config (`pnpm format`).
- `pnpm typecheck:fe`, `pnpm typecheck:be`, and `pnpm typecheck:e2e` are advisory and may fail. `pnpm type-coverage:fe` must not go down; raise `typeCoverage.atLeast` in `apps/fe/package.json` when coverage improves. `pnpm type-coverage:be` must not go up; lower `typeCoverage.maxErrors` in `apps/be/package.json` when `deno check` errors drop.
