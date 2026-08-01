# Coding Standards

## TypeScript

- `strict: true` everywhere (`tsconfig.base.json`), plus `noUncheckedIndexedAccess`,
  `noImplicitOverride`, `noUnusedLocals`/`noUnusedParameters`. No workspace member may loosen these
  in its own `tsconfig.json` without an explicit, commented reason.
- No `any`. `unknown` + narrowing, or a real type. `@typescript-eslint/no-explicit-any` is a
  warning today and should be treated as a near-blocker in review; it will move to `error` once
  the initial scaffolds (Nest/Angular CLI defaults) are cleaned of any generated `any`s.
- Prefer `type` for shapes/unions, `interface` for anything meant to be implemented (ports,
  provider abstractions like `AIProvider`, `NhlDataSource`).
- No `// @ts-ignore`. If a type is genuinely wrong, fix or narrow it; if a library's types are
  broken, add a scoped `.d.ts` override, not a suppression at the call site.

## Architecture rules

- Dependency direction is one-way: `interface -> application -> domain`, with `infrastructure`
  implementing interfaces the other layers define (see
  [01-architecture-overview.md](01-architecture-overview.md)). A `domain`-layer file importing
  Nest, Prisma, or Angular is a review blocker.
- A provider's shape (Yahoo, an AI vendor, an NHL data source) never crosses its integration
  boundary. If you find yourself importing a Yahoo response type outside
  `modules/yahoo-integration`, stop and add a mapper.
- No hard-coded league rules. Scoring categories, roster slots, and keeper rules are always data
  (`LeagueScoringSettings`, `RosterConfiguration`, `KeeperRule`), never a `switch` on a league name
  or a magic number buried in analytics code.
- Analytics computes, AI explains — never the reverse (see
  [07-ai-architecture.md](07-ai-architecture.md)). A pull request that has an LLM call producing a
  number used in a decision is a design violation, not a style nit.

## Dependency injection & coupling

- Nest DI for `apps/api`; constructor injection, program to interfaces for anything with more than
  one real or plausible implementation (repositories, `AIProvider`, `NhlDataSource`).
- No module-level mutable singletons/global state outside a framework's own DI container. If two
  features need to share state, it belongs in a service both can inject, not a module-scope
  variable.
- `packages/*` have zero runtime dependency on `apps/*` — a shared package must build and test in
  isolation.

## Testing

- Unit tests colocated with source (`*.spec.ts`) for `application`/domain logic — these should not
  need a database or network and should run fast enough to be run on every save.
- Integration tests for `infrastructure` (Prisma repositories, Yahoo client, Ollama client)
  against real (containerized) dependencies, not mocks of the thing being tested — a repository
  test that mocks Prisma isn't testing anything.
- `packages/analytics` valuation/projection logic is held to the highest test bar in the codebase:
  it is the thing every recommendation ultimately traces back to.

## Formatting & linting

- Prettier is the only source of formatting truth (`.prettierrc.json`); do not hand-format against
  it in review.
- ESLint (flat config) enforced per workspace: a shared config for plain-TS packages/workers
  (`eslint.config.mjs`), framework-specific configs for `apps/web` (Angular ESLint) and `apps/api`
  (Nest's default) — see each app's own `eslint.config.*`.
- `pnpm lint` / `pnpm format:check` are expected to pass before merge; wiring these into CI is
  tracked as part of the MVP roadmap, not yet present at this foundation phase.

## Commits

- Meaningful, present-tense, scoped messages. [Conventional Commits](https://www.conventionalcommits.org/)
  style (`feat(draft): ...`, `fix(yahoo-sync): ...`, `docs: ...`) is recommended so a future
  changelog can be generated mechanically, but is not yet enforced by tooling at this phase.
- No commit should mix an architectural change with an unrelated feature — the bounded-context
  module structure exists so most changes naturally touch one context at a time; a commit that
  doesn't should be examined for a boundary violation.

## Explicitly avoid

Quick hacks, global state abuse, hard-coded league rules, tight coupling between bounded contexts,
and provider-specific assumptions leaking outside their integration module. These are the specific
anti-patterns this project was set up to prevent from day one — treat them as review blockers, not
style preferences.
