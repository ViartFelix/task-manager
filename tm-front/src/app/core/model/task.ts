import {TaskStatus} from "../enum/model/task-status";

export interface SingleRawTask {
  id: number
  name: string
  description?: string
  status: TaskStatus,
  difficulty?: number,
  time?: number,
  createdAt: string
  updatedAt?: string
}

export type TaskRawServerResponse = SingleRawTask[]

export const TASK_MIN_DIFFICULTY: number = 1
export const TASK_MAX_DIFFICULTY: number = 13

export const TASK_MIN_TIME_ESTIMATE: number = 1
export const TASK_MAX_TIME_ESTIMATE: number = 13
