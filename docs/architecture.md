# Architecture

This starter keeps one CAP application package and lets the framework supply generic read behavior. Business decisions live in ordinary TypeScript functions independent of CAP.

## Current implementation

```mermaid
flowchart TD
    Client["HTTP client"] --> Service["srv/task-service.cds"]
    Service --> Handler["srv/task-service.ts"]
    Handler --> Rule["src/domain/task.ts"]
    Handler --> DB["db/schema.cds · SQLite"]
```

The Tasks projection is read-only. The completeTask action reads the existing state, calls the pure decision function, and updates the database if the decision succeeds. A conditional update compares the observed state with the stored state before changing it. Repeated completion, an absent task and a conflicting update produce explicit errors.

The CAP handler owns the request mapping, persistence operations and error translation. The domain function owns the allowed state transition. CAP manages the handler's request transaction. The CDS status type describes the boundary values, while the domain function defines the behavioral rule.

## Responsibility boundaries

| Concern | Owner |
| --- | --- |
| API and coarse authorization contracts | `srv/*.cds` |
| Request mapping, CAP handlers and error translation | `srv/*.ts` |
| Invariants, decisions and transitions | `src/domain/` |
| Use-case orchestration, if needed | `src/application/` |
| Persistence contracts | `db/*.cds` |
| Persistence and external I/O adapters, if needed | `src/adapters/` |

Keep dependencies directed from CAP adapters to independent decisions. Do not use CAP requests, CQN, generated model types or database rows as domain inputs. Map the relevant facts to plain TypeScript data. Pass time, identity and other external facts explicitly when they affect a decision.

## Evolving the application

Classify each slice before adding structure.

- Data-centric CRUD can use CAP's generic handlers and CDS constraints.
- Behavioral commands need authoritative business rules and a write path that cannot bypass them.
- Queries and reports can use direct read adapters with data shaped for the consumer.
- Integrations need explicit mappings, transport and failure handling. Introduce independent decision logic when the integration contains policy.

The current action is small enough for direct coordination in the handler. Extract an application use case when the sequence of independent decisions and effects warrants one. Introduce ports shaped around the operation that needs them. Add a persistence adapter when queries or mappings become independently complex.

## Configuration and effects

Use CAP configuration profiles and service bindings for framework and infrastructure settings. Validate custom settings explicitly. A direct parser is appropriate for a few scalar values. Consider runtime schema libraries for complex structures, or JSON Schema when several consumers need the same machine-readable contract. Keep one authoritative definition and distinguish invalid values from missing values.

Keep credentials in bindings or environment-specific secret management. The provided SQLite configuration is for development and tests. Production persistence, authentication and access control must be chosen for the actual application. For BTP, introduce HANA, an appropriate identity setup, Destination or Event Mesh when required.

Preserve the transaction boundary around state changes. A local database transaction does not guarantee atomicity with a remote system. When an external effect must reliably follow a local state change, consider an outbox or another explicit consistency strategy, with idempotency and failure handling appropriate to the requirement.

## Package and deployment boundaries

Use one package while the application shares dependencies, build artifacts, deployment and data ownership. Multiple service definitions alone do not require separate packages. Split into npm workspaces when independently deployable applications or reusable packages need explicit dependency boundaries. Verify their independent builds and the artifacts actually deployed. Shared CDS models should have clear ownership and versioned contracts where consumers evolve independently.

## Verification

| Boundary | Test |
| --- | --- |
| Decision | Test accepted and rejected transitions without CAP. |
| Service | Test the actual action, persistence and protection against generic writes through HTTP. |
| Build | Compile the CDS model and TypeScript handlers, then exercise the HTTP contract using the generated JavaScript. |
| Production integrations | Add targeted environment tests when actual production bindings and dependencies exist. |

The test environment uses in-memory SQLite. A successful local test establishes the tested behavior for that environment. It does not establish HANA-specific behavior, BTP authorization or deployment correctness.

See [CONTRIBUTING.md](../CONTRIBUTING.md) for verification commands and [CAP TypeScript support](https://cap.cloud.sap/docs/node.js/typescript) for framework conventions.
