import assert from "node:assert/strict";
import { test } from "node:test";
import { completeTask } from "../../src/domain/task";

test("an open task may be completed", () => {
  assert.deepEqual(completeTask("open"), { kind: "completed", status: "completed" });
});

test("a completed task cannot be completed again", () => {
  assert.deepEqual(completeTask("completed"), {
    kind: "rejected",
    code: "TASK_ALREADY_COMPLETED",
  });
});
