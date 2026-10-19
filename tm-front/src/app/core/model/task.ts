import {TaskStatus} from "../enum/model/task-status";

export interface SingleRawTask {
  id: number
  name: string
  description?: string
  status: TaskStatus
  createdAt: string
  updatedAt?: string
}

export type TaskRawServerResponse = SingleRawTask[]
