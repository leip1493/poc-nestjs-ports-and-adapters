---
name: evolve-rule
description: Add or change an architectural or convention rule without letting documentation, lint and tests drift. Use when a new rule is needed, an existing one is too weak, or a check must be enforced automatically.
---

# Evolve a rule

A rule only exists when it is registered and enforced. Prose in `AGENTS.md` or
`docs/agents/` is not a rule until something fails when it is broken.

## Steps

1. Add the rule to `tools/rules/registry.json` with a unique ID
   (`ARCH-*`, `CNV-*`, `TEST-*`, `GEN-*`), a title, a description, the files
   that enforce it and a documentation anchor.
2. Implement the enforcement:
   - layer or module graph: `.dependency-cruiser.js` (add the ID in `comment()`);
   - import or syntax ban: `.oxlintrc.json` (put the ID in the `message`);
   - behavioural rule: a spec under `test/` (assert the file contains the ID).
3. Prove it catches the violation. Create a temporary file that breaks the
   rule, run `npm run lint` and/or `npm run arch:check`, confirm the expected
   ID appears, then delete the file. Never ship a rule without seeing it fail.
4. Run `npm run rules:docs`. Never edit `docs/rules.md` by hand.
5. Run `npm run check`. The meta test fails if a rule has no check or a check
   has no rule.

## oxlint caveat

Overlapping overrides do not merge `no-restricted-imports`: the last matching
override wins. Keep the most specific override last, and repeat the shared
patterns (test libraries, parent imports) in it. See the current
`.oxlintrc.json` order.

## Done

The rule is registered, enforced, documented and covered by a negative test;
`npm run check` passes.
