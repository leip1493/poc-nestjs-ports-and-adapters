#!/usr/bin/env node
'use strict';

/**
 * Canonical skills live in skills/. Claude Code loads them from
 * .claude/skills/, so that folder is generated and checked, never edited.
 *
 *   node tools/skills/sync.js          # write .claude/skills
 *   node tools/skills/sync.js --check  # fail if a copy is missing or stale
 */

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..', '..');
const source = path.join(root, 'skills');
const target = path.join(root, '.claude', 'skills');
const check = process.argv.includes('--check');

function skillFolders() {
  return fs
    .readdirSync(source, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((name) => fs.existsSync(path.join(source, name, 'SKILL.md')))
    .sort();
}

function contentsFor(name) {
  return fs.readFileSync(path.join(source, name, 'SKILL.md'), 'utf8');
}

function main() {
  const names = skillFolders();
  const problems = [];

  for (const name of names) {
    const destination = path.join(target, name, 'SKILL.md');
    const expected = contentsFor(name);

    if (check) {
      const current = fs.existsSync(destination)
        ? fs.readFileSync(destination, 'utf8')
        : null;

      if (current !== expected) problems.push(path.relative(root, destination));
      continue;
    }

    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(destination, expected);
  }

  if (check && problems.length > 0) {
    console.error(
      `Skill copies are stale or missing:\n${problems.map((file) => `  ${file}`).join('\n')}\nRun \`npm run skills:sync\`.`,
    );
    process.exitCode = 1;
    return;
  }

  if (!check) console.log(`Synced ${names.length} skills to .claude/skills.`);
}

main();
