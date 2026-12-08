<p align="center">
  <a href="https://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

# NestJS · Ports and Adapters template

[![Ask DeepWiki](https://deepwiki.com/badge.svg)](https://deepwiki.com/leip1493/poc-nestjs-ports-and-adapters)

A starting point for NestJS services built with the Ports and Adapters (Hexagonal) architecture: domain logic is isolated from frameworks and infrastructure, and every layer is tested.

**Stack:** Node.js 24 · NestJS 12 · TypeScript 6 · TypeORM 1 + SQLite (in memory) · Jest 30 · oxlint · dependency-cruiser · Docker

## Background

I built this template as a personal project. It later became the foundation of the standard template I created for Node.js APIs at a company I worked for. That template is now part of the company's internal developer platform, where a scaffolding wizard uses it to generate new Node.js API services.

This repository is the original personal project. It doesn't include the company's version, its changes or any proprietary code.

## Start a new project from this template

1. Copy the repository without its history: use **Use this template** on GitHub, or `npx degit leip1493/poc-nestjs-ports-and-adapters my-service`.
2. Set `name`, `description`, `author` and `license` in `package.json`, and replace `LICENSE` with your project's own.
3. Install and check that everything passes:
   ```bash
   nvm use 24        # Node >= 24.15 (nvm-windows: nvm use 24)
   npm install
   npm test && npm run test:e2e && npm run lint
   ```
4. Use the `user` module as the reference for your own modules: [docs/agents/architecture.md](docs/agents/architecture.md#adding-a-new-module-example-product).

## Running the app

| | Command | Notes |
|---|---|---|
| Docker, development | `docker compose up` | Hot reload. Source is mounted into the container. After changing `package.json`: `docker compose up --build --renew-anon-volumes` |
| Docker, production | `docker build -t my-service . && docker run -p 3000:3000 my-service` | Multi-stage image, no dev dependencies |
| Local | `npm run start:dev` | Watch mode. `npm run start:prod` runs the build in `dist/` |

The app runs on http://localhost:3000 (`PORT` changes it). Swagger UI: http://localhost:3000/api.

### Endpoints

| Method | Path | Result |
|---|---|---|
| `GET` | `/` | Health check |
| `POST` | `/user` | Creates a user `{ name, email }`. 400 if invalid |
| `GET` | `/user` | Lists users |
| `GET` | `/user/:id` | Finds a user. 400 if the id is not a UUID, 404 if it doesn't exist |

## Architecture

```
src/
├── user/                         # one folder per module (bounded context)
│   ├── domain/                   # entity, value objects, port (UserRepository), UserNotFound
│   ├── application/              # use cases: user-creator/, get-all-users/, user-finder/
│   └── infrastructure/           # Nest module, controller, DTOs, persistence/ (TypeORM adapter)
├── shared/
│   ├── domain/                   # base exceptions (InvalidArgument, NotFound), Uuid
│   └── infrastructure/           # exception filter (domain errors -> HTTP), DB client
├── app.module.ts
└── main.ts
test/                             # mirror of src/: every test lives here
├── user/
│   ├── domain/                   # Object Mothers + entity and value object specs
│   ├── application/              # use case specs (ports mocked)
│   ├── infrastructure/           # adapter integration specs (real in-memory DB)
│   └── user.e2e-spec.ts          # HTTP e2e for the module
├── shared/
└── app.e2e-spec.ts               # app-level e2e
```

- Dependencies point inwards: `infrastructure -> application -> domain`, enforced by `npm run arch:check`.
- `src/` contains production code only: no specs, Object Mothers or test libraries (`npm run lint` enforces it).
- Imports use two generic aliases: `@/*` -> `src/*` and `@test/*` -> `test/*`.

## Quality gates

```bash
npm run check       # every gate below, in order
npm run arch:check  # dependency-cruiser: layers, cycles, cross-module imports
npm run rules:check # docs/rules.md is generated from tools/rules/registry.json
npm run test:cov    # coverage thresholds from jest.config.js
npm run lint        # oxlint, including test-code-in-src and parent relative imports
npm run format:check
```

Every rule is registered in [tools/rules/registry.json](tools/rules/registry.json) with the check that enforces it. The rendered table is [docs/rules.md](docs/rules.md). A meta test fails when a rule has no check or a check is not registered, so documentation cannot drift from enforcement. CI runs `npm run check` on every pull request.

## Generate a module

```bash
npm run gen -- module product          # domain, port, TypeORM adapter, module, controller, tests
npm run gen -- module product --dry-run --json
npm run gen -- use-case product create-product
npm run gen -- use-case product find-product --query
```

The generator is deterministic: its output is compared against golden manifests in `test/golden/`. If you change a template on purpose, run `npm run gen:update-golden` and review the diff. The `new-module` and `new-use-case` skills under [skills/](skills/) document the full workflows.

Skills are canonical in `skills/` and generated into `.claude/skills/` with `npm run skills:sync`.

## Tests

```bash
npm test            # unit + integration (test/**/*.spec.ts)
npm run test:e2e    # e2e (test/**/*.e2e-spec.ts)
npm run test:cov    # coverage + thresholds
```

Features are built test-first (TDD).

## Working with AI agents

Rules and context for coding agents live in [AGENTS.md](AGENTS.md) (Claude Code reads it through `CLAUDE.md`). It is a short index: the detail is in [docs/agents/](docs/agents/), loaded only when a task needs it.

The repo is built to stay honest as agents change it:

- **Deterministic generation:** `tools/gen/` produces modules and use cases; golden tests compare every byte.
- **Enforced rules:** `docs/rules.md` is generated from `tools/rules/registry.json`; oxlint, dependency-cruiser and meta tests fail when a rule is unregistered or unenforced.
- **Skills as procedures:** `skills/` holds the workflows (`new-module`, `new-use-case`, `evolve-rule`), synced to `.claude/skills/` and checked for drift.
- **One gate:** `npm run check` runs every check, and CI runs it on every pull request.

## License

[MIT](LICENSE)
