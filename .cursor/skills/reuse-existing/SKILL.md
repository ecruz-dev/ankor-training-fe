---
name: reuse-existing
description: >-
  Prefer extending or moving existing types, helpers, and hooks instead of
  adding a parallel concept. Use when introducing a utility, type, hook,
  module, package, or a second way to do something that already exists;
  when tempted to copy a helper into another package; or when “keep the
  change focused” would block a small extract.
---

# Skill: Reuse existing abstractions

Repo-agnostic. Search by behavior in the same kind of place this repo already
uses for that thing (feature `utils/`, `shared/`, `lib/`, `api/utils`, an
existing `*Service`). There is no architecture skill yet — do not invent a
new shared layer to dodge this procedure.

## Procedure

1. **Search first** in the places this repo already uses for that kind of
   thing. Match by behavior, not only by name.
2. **Right shape, right place** — extend or call it. Do not add a parallel
   name (`*2`, `*Helper`, `*Utils`, a second HTTP wrapper, a one-off form/async
   wrapper).
3. **Right idea, wrong package or too narrow** — do not duplicate. Stop and
   propose: move, extract a shared export, or widen the original. That
   extract is **in scope** for this task, not an unrelated refactor.
   A new package, new published export, or extra repo still needs a yes —
   ask, then do that. Do not ship a copy while waiting.
4. **Nothing exists** — put it next to similar code in an existing folder.
   A new layer or package only with explicit confirmation.

## “Focused change”

Means: do not refactor a neighboring feature. It does **not** mean: do not
move the one symbol this task needs to reuse.

Modifying the original concept is the default when the alternative is a
second concept. Exception: published wire/contract types — version or
confirm before breaking callers.
