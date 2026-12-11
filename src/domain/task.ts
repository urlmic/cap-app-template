export type TaskStatus = "open" | "completed";

export type Completion =
  | Readonly<{ kind: "completed"; status: "completed" }>
  | Readonly<{ kind: "rejected"; code: "TASK_ALREADY_COMPLETED" }>;

export function completeTask(status: TaskStatus): Completion {
  if (status === "completed") {
    return { kind: "rejected", code: "TASK_ALREADY_COMPLETED" };
  }
  return { kind: "completed", status: "completed" };
}
