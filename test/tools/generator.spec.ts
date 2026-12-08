import { execFileSync, spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = path.resolve(__dirname, '../..');
const cli = path.join(root, 'tools', 'gen', 'cli.js');
const goldenDir = path.join(root, 'test', 'golden');

// GEN-001: generator output is checked against the golden manifests.
type GenResult = { created: string[]; skipped: string[] };

function run(args: string[]): string {
  return execFileSync(process.execPath, [cli, ...args], {
    cwd: root,
    encoding: 'utf8',
  });
}

function runJson(args: string[], out: string): GenResult {
  return JSON.parse(run([...args, '--out', out, '--json'])) as GenResult;
}

function walk(dir: string, base = dir): string[] {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) => {
      const full = path.join(dir, entry.name);

      if (entry.isDirectory()) return walk(full, base);

      return [path.relative(base, full).split(path.sep).join('/')];
    })
    .sort();
}

function hash(file: string): string {
  return crypto
    .createHash('sha256')
    .update(fs.readFileSync(file))
    .digest('hex');
}

function manifest(name: string): {
  command: string;
  files: Record<string, string>;
} {
  return JSON.parse(
    fs.readFileSync(path.join(goldenDir, `${name}.json`), 'utf8'),
  ) as { command: string; files: Record<string, string> };
}

describe('generator', () => {
  it('generates the module exactly as the golden manifest', () => {
    const out = fs.mkdtempSync(path.join(os.tmpdir(), 'gen-golden-'));
    const expected = manifest('module-product');

    try {
      runJson(['module', 'product'], out);
      expect(expected.command).toBe('module product');
      expect(
        Object.fromEntries(
          walk(out).map((relative) => [
            relative,
            hash(path.join(out, relative)),
          ]),
        ),
      ).toEqual(expected.files);
    } finally {
      fs.rmSync(out, { recursive: true, force: true });
    }
  });

  it.each([
    {
      name: 'use-case-command',
      commands: [
        ['module', 'product'],
        ['use-case', 'product', 'create-product'],
      ],
    },
    {
      name: 'use-case-query',
      commands: [
        ['module', 'product'],
        ['use-case', 'product', 'find-product', '--query'],
      ],
    },
  ])('generates $name exactly as the golden manifest', ({ name, commands }) => {
    const out = fs.mkdtempSync(path.join(os.tmpdir(), 'gen-golden-'));
    const expected = manifest(name);

    try {
      let last: GenResult | undefined;

      for (const args of commands) last = runJson(args, out);

      expect(last?.created.sort()).toEqual(Object.keys(expected.files).sort());

      for (const [relative, expectedHash] of Object.entries(expected.files)) {
        expect(hash(path.join(out, relative))).toBe(expectedHash);
      }
    } finally {
      fs.rmSync(out, { recursive: true, force: true });
    }
  });

  it('writes nothing on --dry-run', () => {
    const out = fs.mkdtempSync(path.join(os.tmpdir(), 'gen-dry-'));

    try {
      const result = JSON.parse(
        run(['module', 'product', '--out', out, '--dry-run', '--json']),
      ) as GenResult;

      expect(result.created.length).toBeGreaterThan(0);
      expect(fs.readdirSync(out)).toEqual([]);
    } finally {
      fs.rmSync(out, { recursive: true, force: true });
    }
  });

  it('rejects reserved or malformed module names', () => {
    for (const name of ['shared', 'app', '1product', 'product!']) {
      const result = spawnSync(process.execPath, [cli, 'module', name], {
        cwd: root,
        encoding: 'utf8',
      });

      expect(result.status).not.toBe(0);
    }
  });

  it('refuses a use case for a module that does not exist', () => {
    const out = fs.mkdtempSync(path.join(os.tmpdir(), 'gen-missing-'));

    try {
      const result = spawnSync(
        process.execPath,
        [cli, 'use-case', 'missing', 'do-thing', '--out', out],
        { cwd: root, encoding: 'utf8' },
      );

      expect(result.status).not.toBe(0);
      expect(result.stderr).toContain(
        'Run `npm run gen -- module missing` first',
      );
    } finally {
      fs.rmSync(out, { recursive: true, force: true });
    }
  });
});
