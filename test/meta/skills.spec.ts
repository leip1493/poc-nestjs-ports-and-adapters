import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '../..');
const sourceDir = path.join(root, 'skills');
const syncedDir = path.join(root, '.claude', 'skills');

// GEN-002: .claude/skills is generated from skills/ and must match it.

function skillNames(): string[] {
  return fs
    .readdirSync(sourceDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((name) => fs.existsSync(path.join(sourceDir, name, 'SKILL.md')))
    .sort();
}

function frontmatter(content: string): Record<string, string> {
  const match = /^---\n([\s\S]*?)\n---\n/.exec(content);
  if (!match) return {};

  return Object.fromEntries(
    match[1]
      .split('\n')
      .filter((line) => line.includes(':'))
      .map((line) => {
        const index = line.indexOf(':');
        return [line.slice(0, index).trim(), line.slice(index + 1).trim()];
      }),
  );
}

describe('skills', () => {
  const names = skillNames();

  it('has at least one skill', () => {
    expect(names.length).toBeGreaterThan(0);
  });

  it.each(names)('%s has valid frontmatter and a synced copy', (name) => {
    const content = fs.readFileSync(
      path.join(sourceDir, name, 'SKILL.md'),
      'utf8',
    );
    const metadata = frontmatter(content);

    expect(metadata.name).toBe(name);
    expect(metadata.description?.length ?? 0).toBeGreaterThan(20);
    expect(
      fs.readFileSync(path.join(syncedDir, name, 'SKILL.md'), 'utf8'),
    ).toBe(content);
  });

  it('keeps skills:check in npm run check', () => {
    const pkg = JSON.parse(
      fs.readFileSync(path.join(root, 'package.json'), 'utf8'),
    ) as { scripts: Record<string, string> };

    expect(pkg.scripts.check).toContain('skills:check');
  });
});
