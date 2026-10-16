import {Component, inject} from '@angular/core';
import {ActivatedRoute, RouterLink} from "@angular/router";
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

  public ngOnInit() {
    this.taskService.getOneTask(this.id).subscribe({
      error: (e) => console.error(e)
    })
  }
}
