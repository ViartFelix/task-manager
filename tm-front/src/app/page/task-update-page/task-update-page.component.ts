import {Component, inject, signal, OnInit} from '@angular/core';
import {ActivatedRoute, Router, RouterLink} from "@angular/router";
import {TaskService} from "../../service/task.service";
import {SingleRawTask} from "../../core/model/task";
import {
  TaskRessourceFormComponent,
  TaskRessourceFormPayload
} from "../../component/task/task-ressource-form/task-ressource-form.component";

@Component({
  selector: 'app-task-update-page',
  standalone: true,
  imports: [
    RouterLink,
    TaskRessourceFormComponent
  ],
  templateUrl: './task-update-page.component.html',
  styleUrl: './task-update-page.component.scss'
})
export class TaskUpdatePageComponent implements OnInit {
  private route = inject(ActivatedRoute)
  public readonly id: number = Number(this.route.snapshot.paramMap.get('id'))

  private taskService: TaskService = inject(TaskService);
  public task = signal<SingleRawTask | undefined>(undefined)

  private router = inject(Router)

  public ngOnInit() {
    this.taskService.getOneTask(this.id).subscribe({
      next: (item) => this.task.set(item),
    })
  }

  public onTaskUpdateSubmit(data: TaskRessourceFormPayload) {
    this.taskService.updateTask(this.id, data).subscribe({
      error: (err) => console.warn("Error when updating the task", err),
      next: () => this.router.navigate(['task', this.id])
    })
  }
}
