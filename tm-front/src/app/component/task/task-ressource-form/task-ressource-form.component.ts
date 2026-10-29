import {Component, inject, input, OnInit, output} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import {TaskStatus, TaskStatusOrder} from "../../../core/enum/model/task-status";
import {TaskService} from "../../../service/task.service";
import {TitleCasePipe} from "@angular/common";
import {enumValidator} from "../../../core/validator/enum-validator";
import {InputErrorDisplayComponent} from "../../form/input-error-display/input-error-display.component";

// Output from this form.
export interface TaskRessourceFormPayload {
  name: string,
  description?: string,
  status: TaskStatus,
}

// Form input (base values from the parent)
export interface TaskRessourceFormInputPayload extends TaskRessourceFormPayload {}

@Component({
  selector: 'app-task-create-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TitleCasePipe,
    InputErrorDisplayComponent
  ],
  templateUrl: './task-ressource-form.component.html',
  styleUrl: './task-ressource-form.component.scss'
})
export class TaskRessourceFormComponent implements OnInit {
  public readonly initial = input<TaskRessourceFormInputPayload>({
    name: '',
    status: TaskStatus.TODO,
  })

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

  public readonly taskSubmit = output<TaskRessourceFormPayload>()

  ngOnInit(): void {
    const initial = this.initial()
    this.taskForm.patchValue({
      ...initial,
      // empty string here because in the tests description can be undefined
      // which is not acceptable as a type and to resolve a faulty test.
      description: initial.description ?? ''
    })
  }

  public onSubmit(): void {
    if( this.taskForm.invalid ) {
      this.taskForm.markAllAsTouched()
      return;
    }

    const data: TaskRessourceFormPayload = {
      name: this.taskForm.controls.name.value as string,
      status: this.taskForm.controls.status.value as TaskStatus,
    }

    const desc: string | null | undefined = this.taskForm.controls.description.value

    if( null !== desc && undefined !== desc && 0 !== desc.length ) {
      data.description = desc
    }

    this.taskSubmit.emit(data)
  }
}
