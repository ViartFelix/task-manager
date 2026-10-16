import { Component } from '@angular/core';
import {
  TaskCreateFormComponent,
  TaskCreateFormPayload
} from "../../component/task/task-create-form/task-create-form.component";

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
  public onTaskCreateSubmit(data: TaskCreateFormPayload): void {
    console.log("Submit !", data)
  }
}
