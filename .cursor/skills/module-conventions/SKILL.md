---
name: module-conventions
description: >-
  File sizing, extraction, and placement for React components, hooks, pages,
  and backend services/controllers. Use when writing, refactoring, or reviewing
  .tsx/.ts modules, splitting a large file, adding a form or list UI, or
  growing a Deno service/controller.
---

# Skill: Module conventions

Structure, sizing, and placement. TypeScript syntax is **typescript-style**.
Reuse vs a parallel concept is **reuse-existing**. Component export shape is
the `react-components` rule.

Applies to frontend (`apps/fe`) and backend (`apps/be` Edge Function modules).

## Sizing

| Kind                            | Target                            | Extract signal                  | Hard stop   |
| ------------------------------- | --------------------------------- | ------------------------------- | ----------- |
| React component / hook          | well under ~150 lines             | approaching 200                 | never 1000+ |
| Page that is mostly composition | keep thin; push UI and state down | page owns fetch + form + layout | never 1000+ |
| Backend service / controller    | well under ~250–300               | approaching 400                 | never 1000+ |

Existing oversized files (evaluations, drills/skills media, some pages) stay
until the task is to split them. Do not grow them further — extract on the way.

## When to extract

- If you can name a chunk of JSX with a noun ("the play dialog", "the filters"), extract a component.
- If you can name a chunk of state/effects with a verb phrase ("load the list", "start playback"), extract a `use*` hook, colocated with the owner.
- If you can name a backend chunk as a rule or step ("build full name", "map media row", "authorize org role"), extract a helper next to the service — not a `CreateXService` / `GetXService` per HTTP verb.

Extracting the one symbol **this task** needs is in scope (**reuse-existing**).
Do not split a neighboring feature in the same change.

## File / folder structure

- **Feature folders, not type buckets.** Frontend: keep pages, components, hooks, and services of one domain under `src/features/<domain>/`. Do not start a global `src/components/` or `src/hooks/` dump.
- **Backend:** keep the existing route → controller → service → dto files. New helpers live beside the module they came from (`foo.helpers.ts` or a colocated `helpers/` file), not in a new top-level layer.
- **Colocate until reused.** Hooks and helpers stay next to the only caller. Move to `shared/`, `lib/`, or `api/utils` on the second real use — search first (**reuse-existing**).
- **One primary export per file;** the exported identifier matches the filename (`SkillsPlayDialog.tsx` → `SkillsPlayDialog`).
- Do not add `index.ts` barrels unless that folder already uses them.

## Frontend extras

- Colocate a `ComponentNameProps` type above the component, with `readonly` fields where appropriate.
- Default to lifted `useState` at the nearest common ancestor. Do not add Context, a global store, or a new data-fetching library until asked (or until prop-drilling clearly exceeds ~2 levels).
- Placeholder/mock data lives in one file at the composition root — not imported deep inside presentational components.

### Forms

Two kits already exist: `src/lib/common/form` (auth) and per-feature `validate*Form` (CRUD). **Do not add a third.** Extend one of those. Do not migrate CRUD onto the auth form kit in an unrelated PR.

## Backend extras

- Keep handlers/controllers thin: parse/validate → call service → map the HTTP response.
- Grow a large service via helpers/concern modules, not a second parallel service for the same resource lifecycle.
- Copy-paste across athletes/coaches/guardians or skills/drills is a **reuse-existing** miss — widen or extract the original instead of a twin file.

## Related

- `typescript-style` — types, `any`, arrows, `readonly`
- `reuse-existing` — do not add a parallel concept
- `.cursor/rules/react-components.mdc` — named `const` exports for **new** UI
