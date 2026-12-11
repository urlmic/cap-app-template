import assert from "node:assert/strict";
import { test } from "node:test";
import { completeTask, type Task, type TaskStore } from "../../src/application/complete-task";
import type { TaskStatus } from "../../src/domain/task";

const openTask: Task = { id: "task-1", title: "Review the starter", status: "open" };

function fakeStore(task: Task | undefined, writeSucceeds = true) {
  const writes: Array<Readonly<{ id: string; expected: TaskStatus; next: TaskStatus }>> = [];
  const store: TaskStore = {
    async loadTask(id) {
      return task?.id === id ? task : undefined;
    },
    async setStatusIfUnchanged(id, expected, next) {
      writes.push({ id, expected, next });
      return writeSucceeds;
    },
  };
  return { store, writes };
}

test("an accepted decision is persisted with its expected state", async () => {
  const { store, writes } = fakeStore(openTask);

  assert.deepEqual(await completeTask(openTask.id, store), {
    kind: "completed",
    task: { ...openTask, status: "completed" },
  });
  assert.deepEqual(writes, [{ id: openTask.id, expected: "open", next: "completed" }]);
  assert.equal(openTask.status, "open");
});

test("a rejected decision does not attempt a write", async () => {
  const { store, writes } = fakeStore({ ...openTask, status: "completed" });

  assert.deepEqual(await completeTask(openTask.id, store), {
    kind: "rejected",
    code: "TASK_ALREADY_COMPLETED",
  });
  assert.deepEqual(writes, []);
});

test("a missing task does not attempt a write", async () => {
  const { store, writes } = fakeStore(openTask);

  assert.deepEqual(await completeTask("missing", store), {
    kind: "rejected",
    code: "TASK_NOT_FOUND",
  });
  assert.deepEqual(writes, []);
});

test("a failed conditional write produces a conflict", async () => {
  const { store, writes } = fakeStore(openTask, false);

  assert.deepEqual(await completeTask(openTask.id, store), {
    kind: "rejected",
    code: "TASK_CONFLICT",
  });
  assert.deepEqual(writes, [{ id: openTask.id, expected: "open", next: "completed" }]);
});
