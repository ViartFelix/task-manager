import {ComponentFixture, TestBed} from '@angular/core/testing';
import {FormControl} from "@angular/forms";
import {
  TaskRessourceFormComponent,
  TaskRessourceFormInputPayload,
  TaskRessourceFormPayload
} from './task-ressource-form.component';
import {TestProviders} from "../../../test/test-providers";
import {
  TASK_FORM_CASES,
  TASK_FORM_CLEAR_BUTTON_CASES,
  TASK_FORM_ERROR_TEST_ID_FIELD,
  TASK_FORM_FIELD_NAMES,
  TASK_FORM_INVALID_CASES,
  TASK_FORM_VALID_CASES,
  TASK_FORM_VALUE_LABEL_CASES,
  TaskFormFields,
  TEST_ID_KEY_NAME_DICT
} from './task-ressource-form.component.mocks';
import {TaskStatus, TaskStatusOrder} from "../../../core/enum/model/task-status";
import {typeInto} from "../../../test/helper/dom-helpers";
import {getValidationMessages} from "../../../core/validator/validation-messages";

describe('TaskRessourceFormComponent', () => {
  let component: TaskRessourceFormComponent;
  let fixture: ComponentFixture<TaskRessourceFormComponent>;
  let taskSubmitSpy: jest.Mock<void, [TaskRessourceFormPayload]>;

  const getRoot = (): HTMLElement => fixture.nativeElement

  const getByTestId = <T extends HTMLElement>(testId: string): T =>
    getRoot().querySelector<T>(`[data-testid="${testId}"]`)!

  /** Provides the inputs, then runs the first change detection (which triggers ngOnInit). */
  const render = (initial?: TaskRessourceFormInputPayload): void => {
    if( undefined !== initial ) {
      fixture.componentRef.setInput('initial', initial)
    }

    fixture.detectChanges()
  }

  const submit = (): void => {
    getByTestId<HTMLButtonElement>('form-submit-button').click()
    fixture.detectChanges()
  }

  /** Error messages displayed for the given form field. */
  const getDisplayedErrors = (field: keyof TaskFormFields): string[] =>
    Array.from(getByTestId(TASK_FORM_ERROR_TEST_ID_FIELD[field]).querySelectorAll('[data-testid="error-list-item"]'))
      .map((item) => item.textContent!.trim())

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskRessourceFormComponent],
      providers: [...TestProviders],
    })
    .compileComponents();

    fixture = TestBed.createComponent(TaskRessourceFormComponent);
    component = fixture.componentInstance;

    taskSubmitSpy = jest.fn()
    component.taskSubmit.subscribe(taskSubmitSpy)
  });

  it('should create', () => {
    render()

    expect(component).toBeTruthy();
  });

  describe('initialization', () => {
    describe('without an initial input', () => {
      beforeEach(() => render())

      it('should use the default values', () => {
        expect(component.taskForm.getRawValue()).toEqual({
          name: '',
          description: '',
          status: TaskStatus.TODO,
          difficulty: null,
          time: null,
        })
      })

      it('should create an invalid form (name is required)', () => {
        expect(component.taskForm.valid).toBe(false)
        expect(component.taskForm.controls.name.hasError('required')).toBe(true)
      })
    })

    describe.each(TASK_FORM_CASES)('with an initial input ($name)', ({ initial, expected }) => {
      beforeEach(() => render(initial))

      it('should set the initial values on the form group', () => {
        expect(component.taskForm.getRawValue()).toEqual(expected.fields)
      })

      it('should display the initial values in the html fields', () => {
        // A range input cannot hold a null value, the browser falls back to its own default one.
        const filledFields = TASK_FORM_FIELD_NAMES.filter((field) => null !== expected.fields[field])

        filledFields.forEach((field) => {
          const element = getByTestId<HTMLInputElement>(TEST_ID_KEY_NAME_DICT[field])

          expect(element.value).toBe(String(expected.fields[field]))
        })
      })
    })

    it('should not update the form when the initial input changes after init', () => {
      const first: TaskRessourceFormInputPayload = {
        name: 'first name',
        description: 'first description',
        status: TaskStatus.IN_PROGRESS,
      }
      const second: TaskRessourceFormInputPayload = {
        name: 'second name',
        description: 'second description',
        status: TaskStatus.DONE,
        difficulty: 11,
        time: 3
      }

      render(first)

      fixture.componentRef.setInput('initial', second)
      fixture.detectChanges()

      // guard: the input really changed
      expect(component.initial()).toEqual(second)

      expect(component.taskForm.getRawValue()).toEqual({ ...first, difficulty: null, time: null })
      expect(getByTestId<HTMLInputElement>(TEST_ID_KEY_NAME_DICT.name).value).toBe(first.name)
    })
  })

  describe('validation', () => {
    beforeEach(() => render())

    describe.each(TASK_FORM_FIELD_NAMES)('field %s', (field) => {
      const setFieldValue = (value: unknown): FormControl => {
        const control = component.taskForm.controls[field] as FormControl

        control.setValue(value)

        return control
      }

      it.each(TASK_FORM_INVALID_CASES[field])('should be invalid $case', ({ value, error }) => {
        expect(setFieldValue(value).hasError(error)).toBe(true)
      })

      it.each(TASK_FORM_VALID_CASES[field])('should be valid $case', ({ value }) => {
        expect(setFieldValue(value).errors).toBeNull()
      })
    })
  })

  describe('template', () => {
    describe('fields', () => {
      beforeEach(() => render())

      it.each(TASK_FORM_FIELD_NAMES)('should render the %s field', (field) => {
        expect(getByTestId(TEST_ID_KEY_NAME_DICT[field])).not.toBeNull()
      })
    })

    describe('status select', () => {
      /** Label of each status, once it went through the task service and the titlecase pipe. */
      const EXPECTED_STATUS_LABELS: Record<TaskStatus, string> = {
        [TaskStatus.TODO]: 'Todo',
        [TaskStatus.IN_PROGRESS]: 'In Progress',
        [TaskStatus.IN_REVIEW]: 'In Review',
        [TaskStatus.DONE]: 'Done',
      }

      let options: HTMLOptionElement[];

      beforeEach(() => {
        render()
        options = Array.from(getRoot().querySelectorAll('[data-testid="input-status-option"]'))
      })

      it('should render one option per status, in the TaskStatusOrder order', () => {
        expect(options.map((option) => option.value)).toEqual([...TaskStatusOrder])
      })

      it('should display the status labels from the task service, in title case', () => {
        expect(options.map((option) => option.textContent!.trim()))
          .toEqual(TaskStatusOrder.map((status) => EXPECTED_STATUS_LABELS[status]))
      })
    })

    describe('user input', () => {
      beforeEach(() => render())

      it.each([
        { field: 'name', typed: 'say hello to mom', expected: 'say hello to mom', event: 'input' },
        { field: 'description', typed: 'give her some flowers', expected: 'give her some flowers', event: 'input' },
        { field: 'status', typed: TaskStatus.IN_PROGRESS, expected: TaskStatus.IN_PROGRESS, event: 'change' },
        { field: 'difficulty', typed: '5', expected: 5, event: 'input' },
        { field: 'time', typed: '8', expected: 8, event: 'input' },
      ] as const)('should update the $field control when the user changes its html field', ({ field, typed, expected, event }) => {
        typeInto(getRoot(), TEST_ID_KEY_NAME_DICT[field], typed, event)

        expect(component.taskForm.controls[field].getRawValue()).toBe(expected)
      })
    })

    describe.each(TASK_FORM_CLEAR_BUTTON_CASES)('$field clear button', ({ field, otherField, buttonWrapperTestId }) => {
      const initial: TaskRessourceFormInputPayload = {
        name: 'feed the cat',
        status: TaskStatus.TODO,
        difficulty: 3,
        time: 11,
      }

      const clickClearButton = (): void => {
        getByTestId(buttonWrapperTestId).querySelector('button')!.click()
        fixture.detectChanges()
      }

      beforeEach(() => render(initial))

      it('should clear the field without changing the other one', () => {
        clickClearButton()

        expect(component.taskForm.controls[field].getRawValue()).toBeNull()
        expect(component.taskForm.controls[otherField].getRawValue()).toBe(initial[otherField])
      })

      it('should not submit the form', () => {
        clickClearButton()

        expect(taskSubmitSpy).not.toHaveBeenCalled()
      })

      it('should leave the cleared field out of the emitted data', () => {
        clickClearButton()
        submit()

        const emitted = taskSubmitSpy.mock.calls[0][0]

        expect(emitted).not.toHaveProperty(field)
        expect(emitted[otherField]).toBe(initial[otherField])
      })
    })

    describe.each(TASK_FORM_VALUE_LABEL_CASES)('$field value label', ({ field, labelName, wrapperTestId, defaultMax }) => {
      const initial: TaskRessourceFormInputPayload = {
        name: 'feed the cat',
        status: TaskStatus.TODO,
        [field]: 3,
      }

      const getLabelText = (): string =>
        getByTestId(wrapperTestId).querySelector('label')!.textContent!.trim()

      it('should display "None" when the field has no value', () => {
        render()

        expect(getLabelText()).toBe(`${labelName} (None)`)
      })

      it('should display the value and the default max when the field has a value', () => {
        render(initial)

        expect(getLabelText()).toBe(`${labelName} (3 / ${defaultMax})`)
      })

      it('should display the max from the field options', () => {
        fixture.componentRef.setInput('fieldOptions', {
          difficulty: { min: 1, max: 20 },
          time: { min: 1, max: 20 },
        })
        render(initial)

        expect(getLabelText()).toBe(`${labelName} (3 / 20)`)
      })

      it('should update when the user changes the html field', () => {
        render()

        typeInto(getRoot(), TEST_ID_KEY_NAME_DICT[field], '5')
        fixture.detectChanges()

        expect(getLabelText()).toBe(`${labelName} (5 / ${defaultMax})`)
      })

      it('should display "None" again when the field is cleared', () => {
        render(initial)

        getByTestId(wrapperTestId).querySelector('button')!.click()
        fixture.detectChanges()

        expect(getLabelText()).toBe(`${labelName} (None)`)
      })
    })

    describe('error display', () => {
      const INVALID_VALUES = {
        name: 'a', // min length
        description: 'a'.repeat(2100), // max length
        status: 'NOT_A_STATUS' as TaskStatus, // enum validation
        difficulty: 999, // max
        time: 999, // max
      }

      beforeEach(() => render())

      it.each(TASK_FORM_FIELD_NAMES)('should not display any error on the %s field before the user interacts with the form', (field) => {
        component.taskForm.patchValue(INVALID_VALUES)
        fixture.detectChanges()

        // guard: the field really has errors to display
        expect(component.taskForm.controls[field].invalid).toBe(true)

        expect(getDisplayedErrors(field)).toEqual([])
      })

      it.each(TASK_FORM_FIELD_NAMES)('should display the errors of the %s field after submitting an invalid form', (field) => {
        component.taskForm.patchValue(INVALID_VALUES)
        submit()

        const expectedMessages = getValidationMessages(component.taskForm.controls[field].errors!)

        // guard: there really are messages to compare
        expect(expectedMessages.length).toBeGreaterThan(0)

        expect(getDisplayedErrors(field)).toEqual(expectedMessages)
      })

      it('should only display errors for the invalid fields after submitting an invalid form', () => {
        component.taskForm.patchValue({
          name: 'a', // the only invalid field (min length)
          description: 'i am the description yay!',
          status: TaskStatus.IN_REVIEW,
          difficulty: 3,
          time: 11,
        })
        submit()

        expect(getDisplayedErrors('name').length).toBeGreaterThan(0)
        expect(getDisplayedErrors('description')).toEqual([])
        expect(getDisplayedErrors('status')).toEqual([])
        expect(getDisplayedErrors('difficulty')).toEqual([])
        expect(getDisplayedErrors('time')).toEqual([])
      })
    })
  })

  describe('form submit', () => {
    describe('when the form is invalid', () => {
      // 'name' is required and empty by default
      beforeEach(() => render())

      it('should not emit anything', () => {
        submit()

        expect(taskSubmitSpy).not.toHaveBeenCalled()
      })

      it('should mark all fields as touched', () => {
        const controls = Object.values(component.taskForm.controls)

        // guard: nothing is touched before submitting
        expect(controls.some((control) => control.touched)).toBe(false)

        submit()

        expect(controls.every((control) => control.touched)).toBe(true)
      })
    })

    describe('when the form is valid', () => {
      // Strict check on the raw calls: toHaveBeenCalledWith would ignore "undefined" properties.
      it.each(TASK_FORM_CASES)('should emit the correct data once ($name)', ({ initial, expected }) => {
        render(initial)

        submit()

        expect(taskSubmitSpy.mock.calls).toStrictEqual([[expected.output]])
      })

      it('should emit the values entered by the user in the html fields', () => {
        render()

        typeInto(getRoot(), TEST_ID_KEY_NAME_DICT.name, 'say hello to the cat')
        typeInto(getRoot(), TEST_ID_KEY_NAME_DICT.description, 'i am the description')
        typeInto(getRoot(), TEST_ID_KEY_NAME_DICT.status, TaskStatus.IN_REVIEW, 'change')
        typeInto(getRoot(), TEST_ID_KEY_NAME_DICT.difficulty, '5')
        typeInto(getRoot(), TEST_ID_KEY_NAME_DICT.time, '8')

        submit()

        expect(taskSubmitSpy.mock.calls).toStrictEqual([[{
          name: 'say hello to the cat',
          description: 'i am the description',
          status: TaskStatus.IN_REVIEW,
          difficulty: 5,
          time: 8,
        }]])
      })
    })
  })
});
