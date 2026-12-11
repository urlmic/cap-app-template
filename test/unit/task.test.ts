import assert from "node:assert/strict";
import { test } from "node:test";
import { decideCompletion } from "../../src/domain/task";

test("an open task may be completed", () => {
  assert.deepEqual(decideCompletion("open"), { kind: "completed", status: "completed" });
});

test("a completed task cannot be completed again", () => {
  assert.deepEqual(decideCompletion("completed"), {
    kind: "rejected",
    code: "TASK_ALREADY_COMPLETED",
  });
});
