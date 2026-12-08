'use strict';

const path = require('node:path');

const { moduleNames } = require('../lib/naming');
const { renderTree } = require('../lib/render');

const TEMPLATES = path.join(__dirname, '..', 'templates', 'module');

async function generateModule({ name, outDir, dryRun = false, force = false }) {
  const names = moduleNames(name);
  const tokens = {
    __module__: names.module,
    __Entity__: names.entity,
    __entity_camel__: names.entityCamel,
    __entity_kebab__: names.entityKebab,
    __entity__: names.entityCamel,
  };

  const result = await renderTree({
    templatesDir: TEMPLATES,
    outDir,
    tokens,
    dryRun,
    force,
  });

  return {
    command: `module ${names.module}`,
    outDir,
    ...result,
    next: [
      `Register ${names.entity}Module in src/app.module.ts (imports).`,
      'Add use cases with `npm run gen -- use-case <module> <name>`.',
      'Run `npm run check`.',
    ],
  };
}

module.exports = { generateModule };
