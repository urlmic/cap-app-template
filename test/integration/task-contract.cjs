const assert = require("node:assert/strict");
const { before, test } = require("node:test");

module.exports = function taskContract(project) {
  const cds = require("@sap/cds");
  const { GET, POST, PATCH, defaults } = cds.test(project);
  defaults.validateStatus = () => true;

  const openID = "22222222-2222-4222-8222-222222222222";
  const completedID = "33333333-3333-4333-8333-333333333333";
  const absentID = "44444444-4444-4444-8444-444444444444";
  const base = "/odata/v4/tasks";

  before(async () => {
    const ready = await GET(base + "/$metadata");
    assert.equal(ready.status, 200, JSON.stringify(ready.data));
    await cds.run(
      cds.ql.INSERT.into("template.tasks.Tasks").entries([
        { ID: openID, title: "Open task", status: "open" },
        { ID: completedID, title: "Completed task", status: "completed" },
      ]),
    );
  });

  test("the action completes an open task and persists the decision", async () => {
    const response = await POST(base + "/completeTask", { ID: openID });
    assert.equal(response.status, 200, JSON.stringify(response.data));
    assert.equal(response.data.status, "completed");

    const stored = await GET(base + "/Tasks(" + openID + ")");
    assert.equal(stored.status, 200);
    assert.equal(stored.data.status, "completed");

    const repeated = await POST(base + "/completeTask", { ID: openID });
    assert.equal(repeated.status, 409, JSON.stringify(repeated.data));
    assert.equal(repeated.data.error.code, "TASK_ALREADY_COMPLETED");
  });

  test("generic writes cannot bypass the command", async () => {
    const response = await PATCH(base + "/Tasks(" + completedID + ")", { status: "open" });
    assert.ok([403, 405].includes(response.status), JSON.stringify(response.data));
    const stored = await GET(base + "/Tasks(" + completedID + ")");
    assert.equal(stored.status, 200);
    assert.equal(stored.data.status, "completed");
  });

  test("completing a missing task is rejected", async () => {
    const response = await POST(base + "/completeTask", { ID: absentID });
    assert.equal(response.status, 404, JSON.stringify(response.data));
    assert.equal(response.data.error.code, "TASK_NOT_FOUND");
  });
};
