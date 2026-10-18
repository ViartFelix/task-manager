import {Component, inject, output} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import {TaskStatus, TaskStatusOrder} from "../../../core/enum/model/task-status";
import {TaskService} from "../../../service/task.service";
import {TitleCasePipe, UpperCasePipe} from "@angular/common";
import {enumValidator} from "../../../core/validator/enum-validator";
import {InputErrorDisplayComponent} from "../../form/input-error-display/input-error-display.component";

export interface TaskCreateFormPayload {
  name: string,
  description?: string,
  status: TaskStatus,
}

@Component({
  selector: 'app-task-create-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TitleCasePipe,
    InputErrorDisplayComponent
  ],
  templateUrl: './task-create-form.component.html',
  styleUrl: './task-create-form.component.scss'
})
export class TaskCreateFormComponent {
  public taskForm = new FormGroup({
    name: new FormControl('', [
      Validators.required,
      Validators.minLength(2),
      Validators.maxLength(255),
    ]),
    description: new FormControl('', [
      Validators.maxLength(2048),
    ]),
    status: new FormControl(TaskStatus.TODO, [
      Validators.required,
      enumValidator(TaskStatus)
    ])
  })

  public readonly taskStatusOrder: TaskStatus[] = [...TaskStatusOrder]

  public readonly taskService = inject(TaskService)

  public readonly taskSubmit = output<TaskCreateFormPayload>()

  public onSubmit() {
    if( this.taskForm.invalid ) {
      console.warn("taskForm is not valid !")
      this.taskForm.markAllAsTouched()
      this.taskForm.updateValueAndValidity()
      return;
    }

    const data: TaskCreateFormPayload = {
      name: this.taskForm.controls.name.value as string,
      status: this.taskForm.controls.status.value as TaskStatus,
    }

    const desc: string | null = this.taskForm.controls.description.value

    if( null !== desc && 0 !== desc.length ) {
      data.description = desc
    }

    this.taskSubmit.emit(data)
  }

  protected readonly Object = Object;
}
