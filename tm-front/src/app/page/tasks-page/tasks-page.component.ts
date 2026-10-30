import {Component, inject, signal, OnInit} from '@angular/core';
import {TaskService} from "../../service/task.service";
import {TaskTableComponent} from "../../component/task/task-table/task-table.component";
import {RouterLink} from "@angular/router";
import {TaskRawServerResponse} from "../../core/model/task";

@Component({
  selector: 'app-tasks-page',
  standalone: true,
  imports: [
    TaskTableComponent,
    RouterLink,
  ],
  templateUrl: './tasks-page.component.html',
  styleUrl: './tasks-page.component.scss'
})
export class TasksPageComponent implements OnInit {
  private taskService: TaskService = inject(TaskService);
  public tasks = signal<undefined | TaskRawServerResponse>(undefined)

  ngOnInit(): void {
    this.taskService.getAllTasks().subscribe({
      next: (r) => this.tasks.set(r),
      error: (e) => console.error(e)
    })
  }
}
