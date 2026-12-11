# Contributing

## Development

Use Node.js 24 and npm. With mise, run `mise install`.

| Command | Purpose |
| --- | --- |
| `npm ci` | Install locked dependencies |
| `npm run dev` | Run CAP with watch mode |
| `npm run check` | Lint, format and type checks |
| `npm test` | Fast unit tests without CAP |
| `npm run test:watch` | Re-run unit tests on changes |
| `npm run test:integration` | Test the source app through HTTP with SQLite |
| `npm run build` | Build the CAP TypeScript application into `gen/` |
| `npm run test:built` | Test the compiled app after a build |
| `npm run ci` | Run the complete local integration gate |

Use the smallest relevant checks during development. Run the HTTP contract when changing service contracts, authorization, persistence, transactions or handler mappings. Run the built test when changing packaging, model layout or build configuration. CI runs the complete gate and audits production dependencies. Report actual check results and any material gaps.

Prefer data-driven tests for repeated scenarios. Express inputs, initial state, expected results and relevant effects as explicit case data, with a separately named test for each case. Keep scenario-specific workflows direct when their steps differ. Avoid deriving expected results from the implementation or adding a generic test framework without a demonstrated need.

## Git and integration

Inspect status and the intended diff before committing. Group commits by coherent intent. Respect branch protections and avoid publishing unrelated changes. Use the [PR template](.github/pull_request_template.md) for pull requests.

## Maintaining project knowledge

Use the README for purpose and setup, AGENTS.md for local invariants, and [Architecture](docs/architecture.md) for system structure and growth guidance. Add additional documents when they have useful content. Record accepted decisions separately from proposals and avoid duplicating authoritative sources.
