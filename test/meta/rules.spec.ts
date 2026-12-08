import fs from 'node:fs';
import path from 'node:path';

import registry from '../../tools/rules/registry.json';

const root = path.resolve(__dirname, '../..');
const RULE_ID = /\b(?:ARCH|CNV|TEST|GEN|SEC)-\d{3}\b/g;

function read(file: string): string {
  return fs.readFileSync(path.join(root, file), 'utf8');
}

const rules = registry.rules;

describe('rules registry', () => {
  it('uses unique, well-formed ids', () => {
    const ids = rules.map((rule) => rule.id);

    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(id).toMatch(/^(?:ARCH|CNV|TEST|GEN|SEC)-\d{3}$/);
    }
  });

  it.each(rules)(
    '$id has at least one automated check',
    ({ id, enforcedBy }) => {
      expect(enforcedBy.length).toBeGreaterThan(0);
      expect(enforcedBy.some((file) => !file.endsWith('.md'))).toBe(true);

      for (const file of enforcedBy) {
        expect(fs.existsSync(path.join(root, file))).toBe(true);
        expect(read(file)).toContain(id);
      }
    },
  );

  it('registers every rule id used by an enforcement file', () => {
    const registered = new Set(rules.map((rule) => rule.id));
    const enforcementFiles = [
      '.dependency-cruiser.js',
      '.oxlintrc.json',
      'jest.config.js',
    ];

    for (const file of enforcementFiles) {
      const ids = read(file).match(RULE_ID) ?? [];

      for (const id of ids) {
        expect(registered.has(id)).toBe(true);
      }
    }
  });

  it('keeps docs/rules.md in sync with the registry', () => {
    const doc = read('docs/rules.md');

    for (const rule of rules) {
      expect(doc).toContain(rule.id);
      expect(doc).toContain(rule.title);
    }
  });

  it('keeps every quality gate in npm run check', () => {
    const pkg = JSON.parse(read('package.json')) as {
      scripts: Record<string, string>;
    };
    const gates = [
      'build',
      'arch:check',
      'rules:check',
      'skills:check',
      'test:cov',
      'test:e2e',
      'lint',
      'format:check',
    ];

    for (const gate of gates) {
      expect(pkg.scripts.check).toContain(gate);
    }
  });
});
