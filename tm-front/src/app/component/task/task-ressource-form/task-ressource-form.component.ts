import {Component, inject, input, OnInit, output} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import {TaskStatus, TaskStatusOrder} from "../../../core/enum/model/task-status";
import {TaskService} from "../../../service/task.service";
import {TitleCasePipe} from "@angular/common";
import {enumValidator} from "../../../core/validator/enum-validator";
import {InputErrorDisplayComponent} from "../../form/input-error-display/input-error-display.component";
import {
  TASK_MAX_DIFFICULTY,
  TASK_MAX_TIME_ESTIMATE,
  TASK_MIN_DIFFICULTY,
  TASK_MIN_TIME_ESTIMATE
} from "../../../core/model/task";

// Output from this form.
export interface TaskRessourceFormPayload {
  name: string,
  description?: string,
  status: TaskStatus,
  difficulty?: number,
  time?: number,
}

// Form input (base values from the parent)
export interface TaskRessourceFormInputPayload extends TaskRessourceFormPayload {}

export interface TaskRessourceFieldOptions {
  difficulty: {
    min: number,
    max: number
  },
  time: {
    min: number,
    max: number
  }
}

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

  /**
   * Field options.
   */
  public readonly fieldOptions = input<TaskRessourceFieldOptions>({
    difficulty: {
      min: TASK_MIN_DIFFICULTY,
      max: TASK_MAX_DIFFICULTY
    },
    time: {
      min: TASK_MIN_TIME_ESTIMATE,
      max: TASK_MAX_TIME_ESTIMATE
    }
  })

  public readonly taskForm = new FormGroup({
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
    ]),
    difficulty: new FormControl<number | null>(null, [
      Validators.min(this.fieldOptions().difficulty.min),
      Validators.max(this.fieldOptions().difficulty.max),
    ]),
    time: new FormControl<number | null>(null, [
      Validators.min(this.fieldOptions().time.min),
      Validators.max(this.fieldOptions().time.max),
    ]),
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
      description: initial.description ?? '',

      difficulty: initial.difficulty ?? null,
      time: initial.time ?? null,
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

    const { description, difficulty, time }: Record<string, FormControl<null | string | number>> = this.taskForm.controls

    if( description.value && 0 !== (description.value as string).length ) {
      data.description = description.value! as string
    }

    if( null !== difficulty.value ) {
      data.difficulty = difficulty.value! as number
    }

    if( null !== time.value ) {
      data.time = time.value! as number
    }

    this.taskSubmit.emit(data)
  }

  public onDifficultyButtonClick(): void {
    const control: FormControl<number | null> = this.taskForm.controls.difficulty

    control.setValue(
      null === control.getRawValue()
        ? this.fieldOptions().difficulty.min
        : null
    )
  }

  public onTimeEstimateButtonClick(): void {
    const control: FormControl<number | null> = this.taskForm.controls.time

    control.setValue(
      null === control.getRawValue()
        ? this.fieldOptions().time.min
        : null
    )
  }

  public get difficultyValueLabel(): string {
    const value: number | null = this.taskForm.controls.difficulty.value

    return null === value
      ? `None`
      : `${value} / ${this.fieldOptions().difficulty.max}`
  }

  public get timeEstimateValueLabel(): string {
    const value: number | null = this.taskForm.controls.time.value

    return null === value
      ? `None`
      : `${value} / ${this.fieldOptions().time.max}`
  }
}
