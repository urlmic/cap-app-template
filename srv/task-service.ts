import cds from "@sap/cds";
import { completeTask, type TaskStatus } from "../src/domain/task";

const { SELECT, UPDATE } = cds.ql;
const tasks = "template.tasks.Tasks";

function readStatus(value: unknown): TaskStatus {
  if (value === "open" || value === "completed") return value;
  throw new Error("Unexpected task status from persistence");
}

export default class TaskService extends cds.ApplicationService {
  async init() {
    this.on("completeTask", async (req) => {
      const id: unknown = req.data.ID;
      if (typeof id !== "string" || id.length === 0) {
        return req.reject({
          status: 400,
          code: "TASK_ID_REQUIRED",
          message: "Task ID is required",
        });
      }

      const row = await cds.run(SELECT.one.from(tasks).where({ ID: id }));
      if (!row) {
        return req.reject({ status: 404, code: "TASK_NOT_FOUND", message: "Task not found" });
      }

      const status = readStatus(row.status);
      const decision = completeTask(status);
      if (decision.kind === "rejected") {
        return req.reject({
          status: 409,
          code: decision.code,
          message: "Task is already completed",
        });
      }

      const changed = await cds.run(
        UPDATE.entity(tasks).set({ status: decision.status }).where({ ID: id, status }),
      );
      if (changed !== 1) {
        return req.reject({
          status: 409,
          code: "TASK_CONFLICT",
          message: "Task changed concurrently",
        });
      }

      return { ID: id, title: row.title, status: decision.status };
    });

    return super.init();
  }
}
