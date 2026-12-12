# CAP application template

A single-package SAP CAP Node.js application starter with TypeScript, a fast unit-test loop and a real CAP integration test. It demonstrates generic reads and one explicit state-changing action backed by an independent business decision.

## Quick start

Requires Node.js 24 and npm. Optionally run `mise install` first.

```sh
npm ci
npm run dev
```

Read the sample tasks at `http://localhost:4004/odata/v4/tasks/Tasks`. Complete the example task with the following request.

```sh
curl -X POST http://localhost:4004/odata/v4/tasks/completeTask \
  -H 'Content-Type: application/json' \
  -d '{"ID":"11111111-1111-4111-8111-111111111111"}'
```

The first call completes the task; a subsequent call is rejected. The sample record is loaded from `test/data/` for local development. The development database is an in-memory SQLite database. It resets when the development application restarts.

## Development

```sh
npm run test:watch
npm run test:integration
npm run ci
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for verification commands. The CI gate checks source code, unit and HTTP behavior, creates a CAP build with `cds build --production`, and runs the HTTP contract against the compiled service.

### Dependency security

CI audits production dependencies separately. As of 2026-12-12, the locked CAP 9 CLI has a transitive development dependency on `ws` 8.22.1 affected by [GHSA-37g9-w4hg-h9qr](https://github.com/advisories/GHSA-37g9-w4hg-h9qr). The upstream CLI shrinkwrap retains that version despite a compatible npm audit fix and a scoped override. Keep development servers on trusted networks, and review the finding when updating the CAP CLI. The production dependency audit found no vulnerabilities at initialization.

## Architecture

Read [Architecture](docs/architecture.md) for responsibilities, boundaries, configuration, transactions and how to evolve the application.

| Path | Responsibility |
| --- | --- |
| `db/` | Persistence models and production initial data, if needed |
| `test/data/` | Local development and test seed data |
| `srv/` | Service contracts and CAP handlers |
| `src/domain/` | Independent business rules |
| `src/application/` | Use cases and their ports |
| `src/adapters/` | CAP-backed persistence and I/O adapters |
| `test/unit/` | Domain and application tests without CAP |
| `test/integration/` | HTTP contract tests |
| `gen/` | Generated build output |

The starter targets CAP 9 and Node.js 24. TypeScript declarations for CAP come from `@cap-js/cds-types`. CDS Typer is included for the standard TypeScript build task.

## Production and growth

The example uses SQLite for local development and tests. It does not configure production persistence, authentication, BTP service instances or deployment descriptors. Add the appropriate environment-specific dependencies and bindings before deploying.

Keep a single CAP package while services share a build and deployment lifecycle. Consider a workspace monorepo when applications need independent deployment or shared packages with independently maintained contracts.
