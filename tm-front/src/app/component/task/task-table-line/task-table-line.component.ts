import {Component, Input} from '@angular/core';
import {SingleRawTask} from "../../../core/model/task";
import {TimestampDatePipe} from "../../../core/pipe/TimestampDatePipe";

@Component({
  selector: 'tr[app-task-table-line]',
  standalone: true,
  imports: [
    TimestampDatePipe
  ],
  templateUrl: './task-table-line.component.html',
  styleUrl: './task-table-line.component.scss'
})
export class TaskTableLineComponent {
  @Input() task!: SingleRawTask | undefined;
}
