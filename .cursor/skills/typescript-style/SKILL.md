---
name: typescript-style
description: >-
  Applies modern TypeScript coding conventions emphasizing strict type safety,
  immutability, and explicit API design. Use when writing, refactoring, or
  reviewing TypeScript or TSX code, or when the user mentions TypeScript style,
  conventions, type safety, or asks to follow typescript-style.
---

# Skill: TypeScript Coding Conventions

Apply these conventions to **new and touched** TypeScript. Do not rewrite an
unrelated file to satisfy them. Do not `any`-wash a whole service in an
unrelated PR.

## 1. Type Safety & Anti-Patterns

- **Ban `any`:** Never use `any` in new or touched lines. Use `unknown` for unstructured or dynamic values.
- **Enforce Type Guarding:** Always narrow `unknown` using explicit type guards (`typeof`, `instanceof`, or custom type predicates) before parsing.
- **Avoid Enums:** Never write `enum`. Use `const` objects with `as const` combined with type extraction, or explicit string literal unions.
- **Prefer `satisfies`:** Use the `satisfies` operator over type casting (`as`) to validate object shapes without losing literal type inference.

## 2. Object and Function Design

- **Explicit Returns:** Define explicit return types for all public-facing APIs, hooks, and exported functions.
- **Flat types:** No inline object nesting. Extract nested shapes into named `type` aliases.
- **Prefer Type Aliases:** Use `type` over `interface` unless `extends` is required.
- **Arrow Functions:** Use arrow function expressions (`const fn = (): void => {}`), including custom React hooks (`export const useHook = … => { … }`). Do not write `export function useHook` in **new** files. Leave existing `function` exports unless the task is migrating them.

## 3. Immutability & Modern Tooling

- **Default to Const:** Always declare variables using `const`. Only use `let` when local reassignment is fundamentally required.
- **Read-Only Arrays:** Use `ReadonlyArray<T>` or `readonly T[]` for lists and collections to prevent unintended array mutations.
- **Readonly Properties:** Default to assigning `readonly` modifiers to configuration properties and immutable state objects.
- **Type-Only Imports:** Always use `import type { ... }` when importing types or interfaces.

## 4. Async

- **Concurrent Async:** Use `Promise.all` for independent asynchronous operations.
- **Defer Await:** Defer `await` until the value is actually needed.

## Examples

For more patterns, see [examples.md](examples.md).

### Const object instead of enum

```typescript
const Status = {
  Active: 'active',
  Archived: 'archived',
} as const;

type Status = (typeof Status)[keyof typeof Status];
```

### `satisfies` over `as`

```typescript
type RouteConfig = { path: string; method: 'GET' | 'POST' };

const routes = {
  health: { path: '/health', method: 'GET' },
} as const satisfies Record<string, RouteConfig>;
```

### Narrow `unknown` before use

```typescript
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
```

Copy a local existing guard if this repo already has one — do not add a second `isRecord`.
