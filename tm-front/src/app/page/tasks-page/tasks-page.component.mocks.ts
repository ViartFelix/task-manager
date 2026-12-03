import {Component, input} from "@angular/core";
import {TaskRawServerResponse} from "../../core/model/task";
import {TaskStatus} from "../../core/enum/model/task-status";

/**
 * Mocks the app-task-table (TaskTableComponent) component.
 * @see {TaskTableComponent}
 */
@Component({
  selector: 'app-task-table',
  standalone: true,
  template: '<table></table>'
})
export class MockedTaskTableComponent {
  public tasks = input<TaskRawServerResponse[]>([])
}

/**
 * Example tasks the server can respond with
 */
export const TASKS_PAGE_MOCKED_SERVICE_TASKS: TaskRawServerResponse = [
  // no optional field.
  {
    id: 1,
    name: 'pet the dog',
    status: TaskStatus.TODO,
    createdAt: '2020-01-10T18:02:45+00',
    difficulty: null,
    time: null,
    description: null,
    updatedAt: null,
  },
  // with a description
  {
    id: 2,
    name: 'pet the cute cat',
    description: 'a cute maine coon',
    status: TaskStatus.IN_PROGRESS,
    createdAt: '2018-08-21T09:35:14+01',
    difficulty: null,
    time: null,
    updatedAt: null,
  },
  // with time and difficulty set
  {
    id: 4,
    name: 'buy a toy for the bernese moutain dog',
    status: TaskStatus.DONE,
    createdAt: '2015-11-09T16:38:12+00',
    updatedAt: '2026-01-18T14:55:47+00',
    time: 11,
    difficulty: 5,
    description: null,
  }
]
