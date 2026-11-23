import {Component, input, output} from "@angular/core";
import {
  TaskRessourceFormInputPayload,
  TaskRessourceFormPayload
} from "../../component/task/task-ressource-form/task-ressource-form.component";
import {TaskStatus} from "../../core/enum/model/task-status";
import {SingleRawTask} from "../../core/model/task";

/**
 * Mock of the Task ressource form component.
 * The "input" part is included to test if there are no data passed to the form.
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

export type SingleTaskFormOutputCase = {
  caseName: string,
  data: TaskRessourceFormPayload
}

/**
 * Tests cases for when the MockedTaskRessourceForm outputs data.
 */
export const TASK_FORM_OUTPUT_CASES: SingleTaskFormOutputCase[] = [
  {
    caseName: 'All fields task',
    data: {
      name: 'pet the dog',
      description: 'the cute samoyed',
      status: TaskStatus.IN_REVIEW,
      time: 8,
      difficulty: 4,
    }
  },
  {
    caseName: 'Without the description and the "todo" status',
    data: {
      name: 'pet the cat',
      status: TaskStatus.TODO,
      difficulty: 11,
      time: 10,
    }
  },
  {
    caseName: 'With the "in progress" status and a set time',
    data: {
      name: 'pet the funny cat',
      description: 'the orange cat',
      status: TaskStatus.IN_PROGRESS,
      time: 9,
    }
  },
  {
    caseName: 'With the "done" status and a set difficulty',
    data: {
      name: 'pet the funny cat',
      description: 'the orange cat',
      status: TaskStatus.DONE,
      difficulty: 3
    }
  },
  {
    caseName: 'Without any optional field',
    data: {
      name: 'pet the orange cat',
      status: TaskStatus.IN_PROGRESS
    }
  }
]

export const TASK_FORM_SUBMITTED_DATA: TaskRessourceFormPayload = {
  name: 'pet the cat',
  description: 'the cute calico cat',
  status: TaskStatus.IN_PROGRESS
}

export const TASK_SERVICE_RETURNED_CREATED_DATA: SingleRawTask = {
  id: 18,
  name: 'pet the cat',
  description: 'the cute calico cat',
  status: TaskStatus.IN_PROGRESS,
  createdAt: '2026-01-08T18:54:18+00:00',
  difficulty: null,
  time: null,
  updatedAt: null,
}
