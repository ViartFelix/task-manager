import {Component, inject} from '@angular/core';
import {ActivatedRoute, Router, RouterLink} from "@angular/router";
import {TaskService} from "../../service/task.service";
import {TimestampDatePipe} from "../../core/pipe/timestamp-date-pipe";

@Component({
  selector: 'app-task-detail-page',
  standalone: true,
  imports: [
    TimestampDatePipe,
    RouterLink
  ],
  templateUrl: './task-detail-page.component.html',
  styleUrl: './task-detail-page.component.scss'
})
export class TaskDetailPageComponent {
  private route = inject(ActivatedRoute);
  public readonly id: number = this.route.snapshot.params['id'];

  private taskService: TaskService = inject(TaskService);
  public task = this.taskService.singleTaskResponse;

  private router = inject(Router)

  public ngOnInit() {
    this.taskService.getOneTask(this.id).subscribe({
      error: (e) => console.error(e)
    })
  }

  public askDeleteConfirmation(): void {
    const question = confirm('Are you sure you want to delete this task ?')

    if( question ) {
      this.taskService.deleteOneTask(this.id).subscribe({
        next: () => this.router.navigate(['task']),
        error: (err) => console.error('Error while deleting the task', err)
      })
    }
  }
}
