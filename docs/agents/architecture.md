# Architecture

Read this before creating or moving files, adding a module, or touching the domain or application layers.

## Folder structure

```
src/
├── <module>/                    # one folder per bounded context (e.g. user/)
│   ├── domain/                  # entities, value objects, ports
│   ├── application/             # use cases, one folder each
│   │   └── <use-case>/          # UseCase.ts, UseCaseRequest.ts
│   └── infrastructure/          # adapters: Nest module, controller, DTOs, persistence
├── shared/
│   ├── domain/                  # base exceptions, shared value objects (Uuid)
│   └── infrastructure/          # global exception filter, DB client
├── app.module.ts                # imports every <module>Module + DB client
└── main.ts                      # bootstrap + Swagger (/api)
test/                            # mirror of src/: same folders, same names
├── <module>/
│   ├── domain/                  # Object Mothers (<Name>Mother.ts) + entity/value object specs
│   ├── application/<use-case>/  # <UseCase>.spec.ts (ports mocked)
│   ├── infrastructure/          # adapter integration specs (real in-memory DB)
│   └── <module>.e2e-spec.ts     # HTTP e2e for the module
├── shared/                      # specs for src/shared
├── app.controller.spec.ts
└── app.e2e-spec.ts              # app-level e2e (health check)
```

## Dependency rule (do not break it)

`infrastructure -> application -> domain`. Never the other way around.

- **domain**: plain TypeScript. No imports from `@nestjs/*`, `typeorm` or any infrastructure. It may import `@/shared/domain/*`.
- **application**: depends only on domain (entities and ports). The only framework import allowed is `@Injectable()` from `@nestjs/common`.
- **infrastructure**: everything framework-specific (Nest modules, controllers, DTOs, TypeORM entities and repositories).

### Enforcement

The rule is not a convention: `npm run arch:check` fails on any violation.

| ID | Check |
|---|---|
| ARCH-001 | `domain` imports only its own files and the shared domain kernel |
| ARCH-002 | `application` imports only domain, its own files and `@nestjs/common` |
| ARCH-003 | `src/shared` never imports a feature module |
| ARCH-004 | modules never import another module's `domain`, `application` or `infrastructure` |
| ARCH-005 | the source graph has no cycles |
| ARCH-006 | `src/` has no test or dev dependencies |

`oxlint` duplicates the import checks for fast feedback and also bans parent relative imports (CNV-001). `dependency-cruiser` resolves the real graph, including relative paths and aliases. The full registry lives in [rules.md](../rules.md).

## Patterns used

- **Value objects** (`UserId`, `UserName`, `UserEmail`) validate in their constructor and throw `InvalidArgument` (`@/shared/domain/exceptions/InvalidArgument`) when the value is invalid. IDs extend `Uuid`, which wraps `crypto.randomUUID()`.
- **Entities** (`User`) are built from value objects and expose `static create(...)` (a brand-new entity: creation-only rules and domain events go here), `static fromPrimitives(...)` (rebuild an existing one, e.g. from the DB, with no side effects) and `toPrimitives()`, typed with a `<Entity>Primitives` interface. Persistence and HTTP work with primitives, never with value objects.
- **Ports** are `abstract class`es in `domain/` (`UserRepository`). An abstract class, not an `interface`, because it doubles as the Nest DI token.
- **Adapters** implement the port in `infrastructure/persistence/`, use the ORM directly (`@InjectRepository(TypeOrmUser)`, with no intermediate Nest service) and are bound in the module: `{ provide: UserRepository, useClass: TypeOrmUserRepository }`. Lookups that may find nothing return `null` (`search(id)`); the use case decides whether that is an error.
- **TypeORM entities** (`TypeOrmUser`) are separate from domain entities and live in `infrastructure/persistence/typeorm/`.
- **Use cases** are `@Injectable()` classes with a single `execute(request)` method, a `<UseCase>Request` interface for their input, and only ports injected. Commands (`UserCreator`) return `void`; queries (`UserFinder`, `GetAllUsers`) return primitives, never domain objects.
- **Controllers** map DTOs to use case requests and contain no logic. New IDs are generated at this edge (`UserId.random().value`). Every endpoint documents its responses for Swagger (`@ApiOkResponse({ type })`, `@ApiBadRequestResponse`, `@ApiNotFoundResponse`, ...). Response DTOs are named `<Entity>ResponseDto`.
- **Input validation lives in the value objects**, not in DTOs: there is no `ValidationPipe` or `class-validator`. Value objects receive untyped HTTP input at runtime, so they must also reject non-string values (`typeof value !== 'string'`), not only malformed strings. Don't add DTO validation unless the user asks for it.
- **Errors**: domain exceptions extend `@/shared/domain/exceptions/*`: `InvalidArgument` (400) and `NotFound` (404), with module-specific subclasses such as `UserNotFound`. `AllExceptionsFilter` (registered as `APP_FILTER`) maps them, passes `HttpException`s through, and turns anything else into a generic 500, logging the error without exposing its message to the client. Throw domain exceptions from the domain and application layers, never `HttpException`s. A new error category gets a new base class in `shared/domain/exceptions` plus a line in the filter.

## Adding a new module (example: `product`)

Start with the generator, then follow the [TDD workflow](tdd.md):

1. **Scaffold.** `npm run gen -- module product` creates the domain entity, its ID, the port, the TypeORM adapter, the Nest module, an empty controller and their mirrored tests. Use the `new-module` skill. The output is covered by the golden test (`npm run gen:update-golden` after intentional template changes).
2. **Register.** Add `ProductModule` to `AppModule.imports` (the generator prints the line).
3. **Behaviour.** In `test/product/application/<use-case>/<UseCase>.spec.ts`, list the behaviour and edge cases as `it.todo`.
4. **Domain, test first.** Write the Object Mothers in `test/product/domain/`, then the value object and entity tests. Extend `src/product/domain/`: `Product.ts`, value objects, and `ProductRepository.ts`.
5. **Use case, test first.** Make the use case spec red, then implement `src/product/application/<use-case>/`: the use case and its request interface.
6. **Infrastructure.** Extend `src/product/infrastructure/` with DTOs and endpoints. Test the adapter against the real in-memory DB (`test/product/infrastructure/persistence/`) and the HTTP flow in `test/product/product.e2e-spec.ts`, both written first as well.

No config changes are needed: the path aliases already cover new modules.
