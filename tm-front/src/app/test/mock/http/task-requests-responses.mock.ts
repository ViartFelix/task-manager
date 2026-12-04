import {SingleRawTask, TaskRawServerResponse} from "../../../core/model/task";
import {FullRawTask, MinimalRawTask} from "../model/task.mocks";
import {TaskRessourceFormPayload} from "../../../component/task/task-ressource-form/task-ressource-form.component";
import {TaskStatus} from "../../../core/enum/model/task-status";

export const GetAllTasksNormalResponse: TaskRawServerResponse = [
  FullRawTask,
  MinimalRawTask,
]

export const GetOneTaskNormalResponse: SingleRawTask = FullRawTask

export const CreateTaskNormalResponse: SingleRawTask = FullRawTask

/** Task form payload where only the required fields are filled. */
export const MinimalTaskRequest: TaskRessourceFormPayload = {
  name: 'Feed the cat',
  status: TaskStatus.TODO,
}

/** Task form payload sent to update an existing task (every field filled). */
export const UpdateTaskNormalRequest: TaskRessourceFormPayload = {
  name: 'Walk the dog (updated)',
  description: 'Around the lake, twice',
  status: TaskStatus.IN_REVIEW,
  difficulty: 8,
  time: 2,
}

/** Server response once UpdateTaskNormalRequest has been applied to FullRawTask. */
export const UpdateTaskNormalResponse: SingleRawTask = {
  ...FullRawTask,
  name: 'Walk the dog (updated)',
  description: 'Around the lake, twice',
  status: TaskStatus.IN_REVIEW,
  difficulty: 8,
  time: 2,
  updatedAt: '2025-03-19T10:00:00Z',
}
