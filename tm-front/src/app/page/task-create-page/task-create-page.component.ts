import {Component, inject} from '@angular/core';
import {
  TaskCreateFormComponent,
  TaskCreateFormPayload
} from "../../component/task/task-create-form/task-create-form.component";
import {TaskService} from "../../service/task.service";
import {Router} from "@angular/router";
import {SingleRawTask} from "../../core/model/task";

@Component({
  selector: 'app-task-create-page',
  standalone: true,
  imports: [
    TaskCreateFormComponent
  ],
  templateUrl: './task-create-page.component.html',
  styleUrl: './task-create-page.component.scss'
})
export class TaskCreatePageComponent {
  private readonly taskService = inject(TaskService)
  private readonly router = inject(Router)

  public onTaskCreateSubmit(data: TaskCreateFormPayload): void {
    /**
     * @FIXME: When the status is "in review", the sent value is "in_reIN_REVIEWview"
     */
    this.taskService.createTask(data).subscribe({
      next: (task: SingleRawTask) => this.router.navigate(['task', task.id]),
      error: (err) => console.warn("Error on sending task create", err)
    })
  }
}
