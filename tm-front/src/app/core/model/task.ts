export interface SingleRawTask {
  id: number
  name: string
  description?: string
  status: string
  createdAt: string
  updatedAt?: string
}

export type TaskRawServerResponse = SingleRawTask[]
