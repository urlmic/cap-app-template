# Repository instructions

Read [README.md](README.md) for purpose and entry points and [CONTRIBUTING.md](CONTRIBUTING.md) for verification and contribution rules. Read [Architecture](docs/architecture.md) when changing service behavior, module boundaries, models, transactions or integrations.

- Keep business decisions and behavioral use-case coordination independently executable without CAP. Keep CDS boundary models, CAP requests, CQN, database rows and integration code at their respective boundaries. Use explicit, operation-specific ports for effects.
- Protect the sample task state transition through the command. Generic CRUD must not bypass its invariant.
- Use CAP's request transaction for effects inside handlers. Make consistency across systems explicit when adding remote effects.
- Keep sample and test data under `test/data/`. Reserve `db/data/` for initial data intended for production deployment.
- Treat `gen/` and `@cds-models/` as generated. Do not edit or commit them.
- Keep credentials and real environment bindings out of version control.

When an existing glossary, ADR, architecture document or other authoritative project source is relevant to the change, inspect it before acting. Distinguish current behavior, accepted decisions, hypotheses and intended future work. Resolve material contradictions rather than silently promoting provisional information to policy.
