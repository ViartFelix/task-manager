import {SingleRawTask} from "../../core/model/task";
import {TaskStatus} from "../../core/enum/model/task-status";

/** What the "id" route param will return for the task details page tests */
export const TASK_DETAIL_ROUTE_ID: number = 999

export const TASK_DETAIL_NORMAL_TASK: SingleRawTask = {
  id: 1,
  name: 'Pet the dog',
  description: 'The bernese mountain dog',
  status: TaskStatus.IN_PROGRESS,
  createdAt: '2026-08-19T19:55:18+00',
  updatedAt: '2026-09-02T09:16:38+00'
}
