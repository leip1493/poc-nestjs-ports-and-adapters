#!/usr/bin/env node
'use strict';

const path = require('node:path');
const { parseArgs } = require('node:util');

const { generateModule } = require('./generators/module');
const { generateUseCase } = require('./generators/use-case');
const { moduleNames } = require('./lib/naming');

const USAGE = `Usage: npm run gen -- <command> <name> [options]

Commands:
  module <name>              Scaffold a bounded context: domain, port,
                             TypeORM adapter, module, empty controller and tests.
  use-case <module> <name>   Scaffold a use case in an existing module.
                             A command by default; add --query for a finder.

Options:
  --query         Generate a query use case (returns primitives).
  --out <dir>     Write into <dir> instead of the current directory.
  --dry-run       Print what would be created without writing anything.
  --json          Machine-readable output (nothing else on stdout).
  --force         Overwrite existing files.
  -h, --help      Show this help.`;

function fail(message) {
  console.error(message);
  process.exitCode = 1;
}

function printHuman(result) {
  const label = result.created.length === 1 ? 'file' : 'files';
  console.log(
    `Created ${result.created.length} ${label} for ${result.command}:`,
  );

  for (const file of result.created) console.log(`  ${file}`);

  if (result.skipped.length > 0) {
    console.log(
      `\nSkipped ${result.skipped.length} existing files (use --force to overwrite):`,
    );
    for (const file of result.skipped) console.log(`  ${file}`);
  }

  console.log('\nNext:');
  for (const step of result.next) console.log(`  - ${step}`);
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      out: { type: 'string' },
      query: { type: 'boolean', default: false },
      'dry-run': { type: 'boolean', default: false },
      json: { type: 'boolean', default: false },
      force: { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });

  if (values.help || positionals.length === 0) {
    console.log(USAGE);
    return;
  }

  const [command, ...args] = positionals;
  const outDir = path.resolve(values.out ?? process.cwd());
  const shared = {
    outDir,
    dryRun: values['dry-run'],
    force: values.force,
  };

  let result;

  try {
    if (command === 'module') {
      if (args.length !== 1) {
        fail(`Expected exactly one module name.\n\n${USAGE}`);
        return;
      }

      // Validate before touching the filesystem so the error is clear.
      moduleNames(args[0]);
      result = await generateModule({ name: args[0], ...shared });
    } else if (command === 'use-case') {
      if (args.length !== 2) {
        fail(`Expected a module and a use case name.\n\n${USAGE}`);
        return;
      }

      result = await generateUseCase({
        moduleName: args[0],
        name: args[1],
        query: values.query,
        ...shared,
      });
    } else {
      fail(`Unknown command "${command}".\n\n${USAGE}`);
      return;
    }

    if (values.json) {
      console.log(JSON.stringify(result, null, 2));
      return;
    }

    printHuman(result);
  } catch (error) {
    fail(error instanceof Error ? error.message : String(error));
  }
}

main().catch((error) => {
  fail(error instanceof Error ? error.message : String(error));
});
