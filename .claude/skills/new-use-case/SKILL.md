---
name: new-use-case
description: Add a command or query use case to an existing module with the deterministic generator. Use when adding behaviour to a module created by the template.
---

# New use case

Use this skill when a module already exists and you need to add behaviour.
Commands write (`execute` returns `void`); queries read and return primitives.

## Steps

1. Confirm the module exists: `src/<module>/domain/<Entity>.ts` must be there.
   If it is not, run the `new-module` skill first.
2. Generate the use case from the repository root:
   ```bash
   npm run gen -- use-case <module> create-<entity>
   npm run gen -- use-case <module> find-<entity> --query
   ```
   Use `--dry-run --json` to review the file list.
3. Register the class in `<Entity>Module` providers (the generator prints the
   class name in its `next` output).
4. Wire it from the controller with a DTO, following the `user` module. New IDs
   are generated at the edge (`<Entity>Id.random().value`), not inside the use
   case.
5. Add the behaviour the generated test does not cover yet, test-first, then
   run `npm run check`.

## Generated skeleton

- `src/<module>/application/<use-case>/<UseCase>.ts`
- `src/<module>/application/<use-case>/<UseCase>Request.ts`
- `test/<module>/application/<use-case>/<UseCase>.spec.ts`

The command request is the entity primitives; the query request is `{ id }`.
Extend it test-first when the use case needs more input.

## Scope

- You may create or modify `src/<module>/application/**`,
  `test/<module>/application/**`, the controller/DTOs of that module and its
  provider list.
- Do not put business rules in the controller or in a DTO.
- Do not edit another module.

## Done

`npm run check` passes and the use case is registered and reachable from HTTP
when it has an endpoint.
