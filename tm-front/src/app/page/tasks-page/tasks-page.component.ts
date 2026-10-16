import {Component, inject} from '@angular/core';
import {TaskService} from "../../service/task.service";
import {TaskTableComponent} from "../../component/task/task-table/task-table.component";
import {RouterLink} from "@angular/router";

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
export class TasksPageComponent {
  private taskService: TaskService = inject(TaskService);
  public tasks = this.taskService.tasksResponse

  ngOnInit(): void {
    this.taskService.getAllTasks().subscribe({
      error: (e) => console.error(e)
    })
  }
}
