import {Component, inject} from '@angular/core';
import {TaskService} from "../../service/task.service";

@Component({
  selector: 'app-tasks-page',
  standalone: true,
  imports: [],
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
