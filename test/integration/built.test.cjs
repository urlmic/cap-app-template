const assert = require("node:assert/strict");
const { existsSync } = require("node:fs");
const { resolve } = require("node:path");

process.env.NODE_ENV = "test";
delete process.env.CDS_TYPESCRIPT;

const project = resolve(__dirname, "../../gen/srv");
assert.ok(existsSync(resolve(project, "srv/task-service.js")), "Build the CAP app first");
require("./task-contract.cjs")(project);
