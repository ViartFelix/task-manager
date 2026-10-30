import {Component, Input} from '@angular/core';
import {SingleRawTask} from "../../../core/model/task";
import {TimestampDatePipe} from "../../../core/pipe/timestamp-date-pipe";

@Component({
  selector: 'tr[app-task-table-line]', // eslint-disable-line @angular-eslint/component-selector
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
