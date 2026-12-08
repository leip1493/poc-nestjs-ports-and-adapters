'use strict';

/**
 * Layer rules for dependency-cruiser.
 *
 * The rule IDs and their descriptions come from tools/rules/registry.json so a
 * check can never exist without being registered (and vice versa). The meta
 * test in test/meta/rules.spec.ts enforces that link.
 */

const registry = require('./tools/rules/registry.json');

const rulesById = new Map(registry.rules.map((rule) => [rule.id, rule]));

function comment(id) {
  const rule = rulesById.get(id);

  if (!rule) {
    throw new Error(
      `Unknown rule ${id}: add it to tools/rules/registry.json first.`,
    );
  }

  return `${id}: ${rule.title}`;
}

/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'ARCH-001-domain-is-isolated',
      comment: comment('ARCH-001'),
      severity: 'error',
      from: { path: '^src/(?:shared|[^/]+)/domain/' },
      to: {
        // crypto is a runtime primitive used by the shared Uuid value object.
        pathNot: [
          '^src/(?:shared|[^/]+)/domain/',
          '^src/shared/domain/',
          '^(?:node:)?crypto$',
        ],
      },
    },
    {
      name: 'ARCH-002-application-depends-on-domain-only',
      comment: comment('ARCH-002'),
      severity: 'error',
      from: { path: '^src/(?:[^/]+)/application/' },
      to: {
        pathNot: [
          '^src/(?:[^/]+)/application/',
          '^src/(?:[^/]+)/domain/',
          '^src/shared/domain/',
          'node_modules/@nestjs/common/',
        ],
      },
    },
    {
      name: 'ARCH-003-shared-kernel-does-not-know-modules',
      comment: comment('ARCH-003'),
      severity: 'error',
      from: { path: '^src/shared/' },
      to: { path: '^src/(?!shared/)[^/]+/' },
    },
    {
      name: 'ARCH-004-no-cross-module-internals',
      comment: comment('ARCH-004'),
      severity: 'error',
      from: { path: '^src/([^/]+)/' },
      to: {
        path: '^src/([^/]+)/(?:domain|application|infrastructure)/',
        pathNot: ['^src/$1/', '^src/shared/'],
      },
    },
    {
      name: 'ARCH-005-no-cycles',
      comment: comment('ARCH-005'),
      severity: 'error',
      from: {},
      to: { circular: true },
    },
    {
      name: 'ARCH-006-no-test-dependencies',
      comment: comment('ARCH-006'),
      severity: 'error',
      from: { path: '^src/' },
      to: {
        path: [
          '^test/',
          'node_modules/(?:jest|ts-jest|@faker-js|jest-mock-extended|supertest|@types/jest)/',
        ],
      },
    },
    {
      name: 'ARCH-006-no-dev-dependencies',
      comment: comment('ARCH-006'),
      severity: 'error',
      from: { path: '^src/' },
      to: { dependencyTypes: ['npm-dev'] },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsConfig: { fileName: 'tsconfig.json' },
    tsPreCompilationDeps: true,
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['require', 'import', 'node', 'default'],
    },
    reporterOptions: {
      dot: { collapsePattern: 'node_modules/[^/]+' },
    },
  },
};
