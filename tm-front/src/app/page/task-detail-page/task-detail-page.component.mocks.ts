import {SingleRawTask} from "../../core/model/task";
import {TaskStatus} from "../../core/enum/model/task-status";
import {TimestampDatePipe} from "../../core/pipe/timestamp-date-pipe";

/** What the "id" route param will return for the task details page tests */
export const TASK_DETAIL_ROUTE_ID: number = 999

export const TASK_DETAIL_NORMAL_TASK: SingleRawTask = {
  id: 1,
  name: 'Pet the dog',
  description: 'The bernese mountain dog',
  status: TaskStatus.IN_PROGRESS,
  difficulty: null,
  time: null,
  createdAt: '2026-08-19T19:55:18+00:00',
  updatedAt: '2026-09-02T09:16:38+00:00'
}

/**
 * Returns a key-value object matching data-testid in the HTML and the expected value (inner text).
 * Key = the data-testid in the HTML
 * Value = What value is expected in the matching key.
 * @param task
 */
export function getDataTestIdValueMapFromTask(task: SingleRawTask): Record<string, string | undefined> {
  const timestampDatePipe = new TimestampDatePipe()

  return {
    "task-details-id": `Task #${task.id}`,
    "task-details-name": `'${task.name}'`,
    "task-details-status": `Status: ${task.status}`,
    "task-details-createdAt": timestampDatePipe.transform(task.createdAt),
    "task-details-description-target": (task.description as string) ?? undefined,
    "task-details-updatedAt-target": task.updatedAt
      ? timestampDatePipe.transform(task.updatedAt as string)
      : undefined,
  }
}
