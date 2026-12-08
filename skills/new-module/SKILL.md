---
name: new-module
description: Scaffold a new bounded context (domain entity, port, TypeORM adapter, Nest module, controller and tests) with the deterministic generator. Use when adding a module to this NestJS ports-and-adapters template.
---

# New module

Use this skill when the task is to add a new bounded context (for example
`product`, `invoice` or `order-item`) to the template.

## Do not hand-write the skeleton

The module is produced by the generator, which is covered by golden tests. If
the generator cannot produce something you need, extend the generator and its
golden manifest first, then use it.

## Steps

1. Confirm the module name with the user. It must be a singular noun in
   `kebab-case` (`order-item`), not `shared`, `app` or `main`.
2. From the repository root, run:
   ```bash
   npm run gen -- module <name>
   ```
   Use `--dry-run --json` first if you want to review the file list.
3. Register `<Entity>Module` in `src/app.module.ts` (the generator prints the
   exact line in its `next` output).
4. Add fields and behaviour test-first. The generated entity starts with `id`
   only; add value objects and use cases through the TDD workflow, not by
   copying files around.
5. Run `npm run check` and fix anything it reports. The generated tests must
   stay green.

## Scope

- You may create or modify `src/<module>/**`, `test/<module>/**` and the single
  registration line in `src/app.module.ts`.
- Do not edit `tools/gen/templates/**` to fix one module. Change the template
  only when the generator itself is wrong, and update the golden manifest with
  `npm run gen:update-golden` in the same change.
- Do not add a second way to do something that the `user` module already does.

## Done

`npm run check` passes, the module is registered, and no `it.todo` is left.
