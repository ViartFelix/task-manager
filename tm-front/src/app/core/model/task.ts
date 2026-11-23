import {TaskStatus} from "../enum/model/task-status";
import {Nullable} from "../type/util";

export interface SingleRawTask {
  id: number
  name: string
  description: Nullable<string>
  status: TaskStatus,
  difficulty: Nullable<number>,
  time: Nullable<number>,
  createdAt: string
  updatedAt: Nullable<string>
}

export type TaskRawServerResponse = SingleRawTask[]

export const TASK_MIN_DIFFICULTY: number = 1
export const TASK_MAX_DIFFICULTY: number = 13

export const TASK_MIN_TIME_ESTIMATE: number = 1
export const TASK_MAX_TIME_ESTIMATE: number = 13
