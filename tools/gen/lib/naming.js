'use strict';

function words(value) {
  return value
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[_\s]+/g, '-')
    .toLowerCase()
    .split('-')
    .filter(Boolean);
}

function capitalize(word) {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function pascalCase(value) {
  return words(value).map(capitalize).join('');
}

function camelCase(value) {
  const result = pascalCase(value);
  return result.charAt(0).toLowerCase() + result.slice(1);
}

function kebabCase(value) {
  return words(value).join('-');
}

const RESERVED = new Set(['app', 'main', 'shared']);

function moduleNames(rawName) {
  if (!/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(rawName)) {
    throw new Error(
      `Invalid name "${rawName}". Use letters, digits, "-" or "_", starting with a letter.`,
    );
  }

  const module = kebabCase(rawName);

  if (RESERVED.has(module)) {
    throw new Error(`"${module}" is reserved by the template.`);
  }

  const entity = pascalCase(module);

  return {
    module,
    entity,
    entityCamel: camelCase(module),
    entityKebab: kebabCase(module),
  };
}

module.exports = { moduleNames, pascalCase, camelCase, kebabCase };
