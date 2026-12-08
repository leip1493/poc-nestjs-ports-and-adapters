'use strict';

const fs = require('node:fs');
const path = require('node:path');

const {
  camelCase,
  kebabCase,
  moduleNames,
  pascalCase,
} = require('../lib/naming');
const { renderTree } = require('../lib/render');

function useCaseNames(rawName) {
  if (!/^[a-z][a-z0-9-]*$/.test(rawName)) {
    throw new Error(
      `Invalid use case "${rawName}". Use kebab-case, starting with a letter (e.g. find-product).`,
    );
  }

  return {
    folder: kebabCase(rawName),
    className: pascalCase(rawName),
    variable: camelCase(rawName),
  };
}

async function generateUseCase({
  moduleName,
  name,
  outDir,
  query = false,
  dryRun = false,
  force = false,
}) {
  const module = moduleNames(moduleName);
  const useCase = useCaseNames(name);
  const entityFile = path.join(
    outDir,
    'src',
    module.module,
    'domain',
    `${module.entity}.ts`,
  );

  if (!fs.existsSync(entityFile)) {
    throw new Error(
      `Module "${module.module}" does not exist in ${outDir}. Run \`npm run gen -- module ${module.module}\` first.`,
    );
  }

  const tokens = {
    __module__: module.module,
    __Entity__: module.entity,
    __entity_camel__: module.entityCamel,
    __entity_kebab__: module.entityKebab,
    __UseCase__: useCase.className,
    __use_case__: useCase.folder,
    __use_case_camel__: useCase.variable,
  };

  const result = await renderTree({
    templatesDir: path.join(
      __dirname,
      '..',
      'templates',
      'use-case',
      query ? 'query' : 'command',
    ),
    outDir,
    tokens,
    dryRun,
    force,
  });

  return {
    command: `use-case ${module.module} ${useCase.folder}${query ? ' --query' : ''}`,
    outDir,
    ...result,
    next: [
      `Register ${useCase.className} in ${module.entity}Module providers.`,
      'Run `npm run check`.',
    ],
  };
}

module.exports = { generateUseCase, useCaseNames };
