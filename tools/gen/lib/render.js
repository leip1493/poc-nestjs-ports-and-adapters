'use strict';

const fs = require('node:fs');
const path = require('node:path');

const prettier = require('prettier');

/** Tokens are replaced longest first so __Entity__ never eats __entity_kebab__. */
const TOKEN_ORDER = [
  '__Entity__',
  '__entity_kebab__',
  '__entity_camel__',
  '__entity__',
  '__module__',
];

function render(text, tokens) {
  return TOKEN_ORDER.reduce(
    (result, token) => result.split(token).join(tokens[token] ?? token),
    text,
  );
}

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

async function format(files) {
  if (files.length === 0) return;

  const root = path.resolve(__dirname, '..', '..', '..');
  const config = await prettier.resolveConfig(path.join(root, 'package.json'));

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    const formatted = await prettier.format(content, {
      ...config,
      filepath: file,
    });

    if (formatted !== content) fs.writeFileSync(file, formatted);
  }
}

/**
 * Renders a template tree into outDir. Paths and contents share the same
 * tokens, so adding a file only means adding it under templates/.
 *
 * Output is formatted with the template's Prettier config: token expansion
 * changes line lengths, so pre-formatting the templates is not enough.
 */
async function renderTree({ templatesDir, outDir, tokens, dryRun, force }) {
  const created = [];
  const skipped = [];
  const written = [];

  for (const relative of walk(templatesDir)) {
    const target = render(relative, tokens);
    const destination = path.join(outDir, target);

    if (path.relative(outDir, destination).startsWith('..')) {
      throw new Error(`Refusing to write outside ${outDir}: ${target}`);
    }

    if (fs.existsSync(destination) && !force) {
      skipped.push(target);
      continue;
    }

    created.push(target);

    if (dryRun) continue;

    const source = fs.readFileSync(path.join(templatesDir, relative), 'utf8');
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(destination, render(source, tokens));
    written.push(destination);
  }

  await format(written);

  return { created, skipped };
}

module.exports = { render, renderTree, walk };
