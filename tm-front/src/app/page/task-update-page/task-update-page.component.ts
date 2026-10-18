import {Component, inject, signal} from '@angular/core';
import {ActivatedRoute, Router, RouterLink} from "@angular/router";
import {
  TaskCreateFormComponent,
  TaskCreateFormPayload
} from "../../component/task/task-create-form/task-create-form.component";
import {TaskService} from "../../service/task.service";
import {SingleRawTask} from "../../core/model/task";

@Component({
  selector: 'app-task-update-page',
  standalone: true,
  imports: [
    RouterLink,
    TaskCreateFormComponent
  ],
  templateUrl: './task-update-page.component.html',
  styleUrl: './task-update-page.component.scss'
})
export class TaskUpdatePageComponent {
  private route = inject(ActivatedRoute)
  public readonly id: number = this.route.snapshot.params['id']

  private taskService: TaskService = inject(TaskService);
  public task = signal<SingleRawTask | undefined>(undefined)

  private router = inject(Router)

  public ngOnInit() {
    this.taskService.getOneTask(this.id).subscribe({
      next: (item) => this.task.set(item),
    })
  }

  public onTaskUpdateSubmit(data: TaskCreateFormPayload) {
    this.taskService.updateTask(this.id, data).subscribe({
      error: (err) => console.error("Error when updating the task", err),
      next: () => this.router.navigate(['task', this.id])
    })
  }
}
