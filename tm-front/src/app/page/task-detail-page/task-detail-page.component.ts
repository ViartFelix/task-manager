import {Component, inject, OnInit, signal} from '@angular/core';
import {ActivatedRoute, Router, RouterLink} from "@angular/router";
import {TaskService} from "../../service/task.service";
import {TimestampDatePipe} from "../../core/pipe/timestamp-date-pipe";
import {SingleRawTask} from "../../core/model/task";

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
export class TaskDetailPageComponent implements OnInit {
  private route = inject(ActivatedRoute);
  public readonly id: number = Number(this.route.snapshot.paramMap.get('id'));

  private taskService: TaskService = inject(TaskService);
  public task = signal<SingleRawTask | undefined>(undefined)

  private router = inject(Router)

  public ngOnInit() {
    this.taskService.getOneTask(this.id).subscribe({
      next: (r) => this.task.set(r),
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
