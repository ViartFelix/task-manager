import {Component, input, output} from "@angular/core";
import {
  TaskRessourceFormInputPayload,
  TaskRessourceFormPayload
} from "../../component/task/task-ressource-form/task-ressource-form.component";
import {TaskStatus} from "../../core/enum/model/task-status";
import {SingleRawTask, Task} from "../../core/model/task";

/** What the "id" route param will return for the task update page tests */
export const TASK_UPDATE_ROUTE_ID: number = 999

/**
 * Mock of the "Task ressource form" component.
 */
@Component({
  selector: 'app-task-create-form',
  standalone: true,
  template: '<div></div>'
})
export class MockedTaskRessourceFormComponent {
  public readonly taskSubmit = output<TaskRessourceFormPayload>()
  public readonly initial = input<TaskRessourceFormInputPayload>()
}

/**
 * What the mock of the service will return when calling "getOneTask"
 */
export const UPDATE_TASK_INITIAL_DATA: SingleRawTask = {
  id: TASK_UPDATE_ROUTE_ID,
  name: 'pet the dog',
  description: 'the cute golden retriever',
  status: TaskStatus.IN_PROGRESS,
  createdAt: '2026-01-08T18:54:18+00:00',
  difficulty: 8,
  time: 3,
  updatedAt: null,
}

/**
 * UPDATE_TASK_INITIAL_DATA once mapped to an entity: what the page stores and passes to the form.
 * Written by hand (not computed with the mapper) so the tests really check the mapping.
 * "updatedAt" is null in the server response, so it is absent here.
 * @see UPDATE_TASK_INITIAL_DATA
 */
export const UPDATE_TASK_INITIAL_ENTITY: Task = {
  id: TASK_UPDATE_ROUTE_ID,
  name: 'pet the dog',
  description: 'the cute golden retriever',
  status: TaskStatus.IN_PROGRESS,
  createdAt: '2026-01-08T18:54:18+00:00',
  difficulty: 8,
  time: 3,
}

/**
 * What the mock of the task ressource form will output.
 */
export const UPDATE_TASK_FORM_SUBMITTED_DATA: TaskRessourceFormPayload = {
  name: 'pet the cat',
  description: 'the cute calico cat',
  status: TaskStatus.IN_PROGRESS
}

/**
 * What the mock of the service will return when calling the "updateTask" method.
 */
export const TASK_SERVICE_UPDATED_DATA: SingleRawTask = {
  id: TASK_UPDATE_ROUTE_ID,
  name: 'pet the cat',
  description: 'the cute calico cat',
  status: TaskStatus.IN_PROGRESS,
  createdAt: '2026-01-08T18:54:18+00:00',
  updatedAt: '2026-09-18T14:51:36+00:00',
  difficulty: 8,
  time: 3
}
