#!/usr/bin/env node
'use strict';

/**
 * Regenerates the golden manifests from the real CLI output.
 * Run after an intentional template change: npm run gen:update-golden
 */

const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..', '..');
const goldenDir = path.join(root, 'test', 'golden');
const cli = path.join(__dirname, 'cli.js');

function walk(dir, base = dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) => {
      const full = path.join(dir, entry.name);

      if (entry.isDirectory()) return walk(full, base);

      return [path.relative(base, full).split(path.sep).join('/')];
    })
    .sort();
}

function hash(file) {
  return crypto
    .createHash('sha256')
    .update(fs.readFileSync(file))
    .digest('hex');
}

function run(args, outDir) {
  const stdout = execFileSync(
    process.execPath,
    [cli, ...args, '--out', outDir, '--json'],
    { cwd: root, encoding: 'utf8' },
  );

  return JSON.parse(stdout);
}

function writeManifest(name, command, outDir, files) {
  const manifest = {
    command,
    files: Object.fromEntries(
      files.map((relative) => [relative, hash(path.join(outDir, relative))]),
    ),
  };

  const destination = path.join(goldenDir, `${name}.json`);
  fs.mkdirSync(goldenDir, { recursive: true });
  fs.writeFileSync(destination, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(
    `Wrote ${path.relative(root, destination)} (${files.length} files).`,
  );
}

function scenario(commands) {
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gen-golden-'));
  let last;

  try {
    for (const args of commands) last = run(args, outDir);
    return { outDir, last };
  } catch (error) {
    fs.rmSync(outDir, { recursive: true, force: true });
    throw error;
  }
}

function main() {
  const moduleOnly = scenario([['module', 'product']]);

  try {
    writeManifest(
      'module-product',
      'module product',
      moduleOnly.outDir,
      walk(moduleOnly.outDir),
    );
  } finally {
    fs.rmSync(moduleOnly.outDir, { recursive: true, force: true });
  }

  const command = scenario([
    ['module', 'product'],
    ['use-case', 'product', 'create-product'],
  ]);

  try {
    writeManifest(
      'use-case-command',
      'module product && use-case product create-product',
      command.outDir,
      command.last.created,
    );
  } finally {
    fs.rmSync(command.outDir, { recursive: true, force: true });
  }

  const query = scenario([
    ['module', 'product'],
    ['use-case', 'product', 'find-product', '--query'],
  ]);

  try {
    writeManifest(
      'use-case-query',
      'module product && use-case product find-product --query',
      query.outDir,
      query.last.created,
    );
  } finally {
    fs.rmSync(query.outDir, { recursive: true, force: true });
  }
}

main();
