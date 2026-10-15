import {Component, inject, Input} from '@angular/core';
import {SingleRawTask} from "../../../core/model/task";
import {TaskTableLineComponent} from "../task-table-line/task-table-line.component";
import {Router} from "@angular/router";

@Component({
  selector: 'app-task-table',
  standalone: true,
  imports: [
    TaskTableLineComponent
  ],
  templateUrl: './task-table.component.html',
  styleUrl: './task-table.component.scss'
})
export class TaskTableComponent {
  @Input() tasks!: SingleRawTask[] | undefined;
  private router = inject(Router);

  public onSeeButtonClick(id: number) {
    this.router.navigate(['/task', id])
  }
}
