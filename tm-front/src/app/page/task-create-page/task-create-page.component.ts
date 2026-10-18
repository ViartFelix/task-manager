import {Component, inject} from '@angular/core';
import {
  TaskCreateFormComponent,
  TaskCreateFormPayload
} from "../../component/task/task-create-form/task-create-form.component";
import {TaskService} from "../../service/task.service";
import {Router, RouterLink} from "@angular/router";
import {SingleRawTask} from "../../core/model/task";

@Component({
  selector: 'app-task-create-page',
  standalone: true,
  imports: [
    TaskCreateFormComponent,
    RouterLink
  ],
  templateUrl: './task-create-page.component.html',
  styleUrl: './task-create-page.component.scss'
})
export class TaskCreatePageComponent {
  private readonly taskService = inject(TaskService)
  private readonly router = inject(Router)

  public onTaskCreateSubmit(data: TaskCreateFormPayload): void {
    this.taskService.createTask(data).subscribe({
      next: (task: SingleRawTask) => this.router.navigate(['task', task.id]),
      error: (err) => console.warn("Error on sending task create", err)
    })
  }
}
