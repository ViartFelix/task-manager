import {TaskStatus} from "../enum/model/task-status";
import {Nullable} from "../type/util";

/** Task entity */
export interface Task {
  id: number
  name: string
  description?: string
  status: TaskStatus,
  difficulty?: number,
  time?: number,
  createdAt: string
  updatedAt?: string
}

/** What properties from the Task interface is nullable / undefined ? */
type NullableTaskKeys = 'description' | 'difficulty' | 'time' | 'updatedAt'

/** Server response for a Task */
export interface SingleRawTask extends Omit<Task, NullableTaskKeys> {
  description: Nullable<string>
  difficulty: Nullable<number>,
  time: Nullable<number>,
  updatedAt: Nullable<string>
}

export type TaskRawServerResponse = SingleRawTask[]

export const TASK_MIN_DIFFICULTY: number = 1
export const TASK_MAX_DIFFICULTY: number = 13

export const TASK_MIN_TIME_ESTIMATE: number = 1
export const TASK_MAX_TIME_ESTIMATE: number = 13
