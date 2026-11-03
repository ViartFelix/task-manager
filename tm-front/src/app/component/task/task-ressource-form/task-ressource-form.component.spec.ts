import {ComponentFixture, TestBed} from '@angular/core/testing';
import {
  TaskRessourceFormComponent,
  TaskRessourceFormInputPayload,
  TaskRessourceFormPayload
} from './task-ressource-form.component';
import {TestProviders} from "../../../test/test-providers";
import {OutputRefSubscription} from "@angular/core";
import {FormControl, FormGroup} from "@angular/forms";
import {
  DEFAULT_FIELDS_VALUES_DICT, DefaultFieldsValuesDictValue,
  TASK_FORM_CASES,
  TASK_FORM_ERROR_FIELDS_DATA_TEST_ID,
  TASK_FORM_ERROR_TEST_ID_FIELD,
  TASK_FORM_INVALID_CASES,
  TASK_FORM_VALID_CASES,
  TaskFormFields,
  TEST_ID_KEY_NAME_DICT,
  TITLE_CASE_TASK_STATUS_ENUM_DICT
} from './task-ressource-form.component.mocks';
import {TaskStatus, TaskStatusOrder} from "../../../core/enum/model/task-status";
import {typeInto} from "../../../test/helper/dom-helpers";
import {getValidationMessages} from "../../../core/validator/validation-messages";

describe('TaskCreateFormComponent', () => {
  let component: TaskRessourceFormComponent;
  let fixture: ComponentFixture<TaskRessourceFormComponent>;

  /** Returns the root HTML of the component (the form in itself) */
  const getHtmlRoot = (): HTMLFormElement => fixture.nativeElement

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskRessourceFormComponent],
      providers: [...TestProviders],
    })
    .compileComponents();

    fixture = TestBed.createComponent(TaskRessourceFormComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe("on creation", () => {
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

      fixture.componentRef.setInput('initial', first)
      fixture.detectChanges() // ngOnInit

      expect(component.taskForm.getRawValue()).toEqual({
        ...first,
        difficulty: null,
        time: null,
      })

      fixture.componentRef.setInput('initial', second)
      fixture.detectChanges()

      // guard: the input really changed
      expect(component.initial()).toEqual(second)

      expect(component.taskForm.getRawValue()).toEqual({
        ...first,
        difficulty: null,
        time: null,
      })

      const nameInput: HTMLInputElement = getHtmlRoot().querySelector('[data-testid="input-name-target"]')!
      expect(nameInput.value).toBe(first.name)
    })

    describe('without an initial input', () => {
      it('should use the default values (empty name and description, TODO status)', () => {
        const group = component.taskForm

        const entries = Object.entries(DEFAULT_FIELDS_VALUES_DICT) as [keyof TaskFormFields, DefaultFieldsValuesDictValue][]

        entries.forEach(([field, expected]) => {
          expect(group.controls[field].getRawValue()).toBe(expected)
        })
      })

      it('should create an invalid form (name is required)', () => {
        const group = component.taskForm

        expect(group.valid).toBe(false)
        expect(group.controls.name.valid).toBe(false)
      })
    })

    describe.each(TASK_FORM_CASES)('initial values ($name)', ({ initial, expected }) => {
      beforeEach(() => {
        fixture.componentRef.setInput('initial', initial)
        fixture.detectChanges()
      })

      it(`should set the initial values on the form group`, () => {
        expect(component.taskForm.getRawValue()).toEqual(expected.fields)
      });


      it('should update the html form values', () => {
        const root: HTMLFormElement = getHtmlRoot();

        const nameInput: HTMLInputElement = root.querySelector('[data-testid="input-name-target"]')!
        expect(nameInput.value).toBe(expected.fields["name"])

        const descriptionInput: HTMLTextAreaElement = root.querySelector('[data-testid="input-description-target"]')!
        expect(descriptionInput.value).toBe(expected.fields["description"] ?? '')

        const statusInput: HTMLSelectElement = root.querySelector('[data-testid="input-status-target"]')!
        expect(statusInput.value).toBe(expected.fields["status"])
      });
    })
  })

  describe('component output events', () => {
    beforeEach(() => {
      fixture.detectChanges();
    })

    describe('on form submit', () => {
      let submitButton: HTMLButtonElement;
      let subscription: OutputRefSubscription;
      let emitted: TaskRessourceFormPayload | undefined = undefined;

      beforeEach(() => {
        submitButton = fixture.nativeElement.querySelector('[data-testid="form-submit-button"]')!
        subscription = component.taskSubmit.subscribe(d => emitted = d)
      })

      afterEach(() => {
        subscription.unsubscribe()
        emitted = undefined
      })

      describe('when the form is invalid', () => {
        beforeEach(() => {
          // 'name' field is required
          component.taskForm.get('name')!.setValue('')
        })

        it('should not emit anything when the form is invalid', () => {
          submitButton.click()
          expect(emitted).toBeUndefined()
        });

        it('should mark all fields as touched', () => {
          const group: FormGroup = component.taskForm
          const controlsNames: string[] = Object.keys(group.controls)

          controlsNames.forEach((name) => {
            expect(group.get(name)!.touched).toBe(false)
          })

          submitButton.click()
          expect(group.valid).toBe(false)

          controlsNames.forEach((name) => {
            expect(group.get(name)!.touched).toBe(true)
          })
        })
      })

      describe('when the form is valid', () => {
        it.each(TASK_FORM_CASES)('should emit the correct data ($name)', ({ initial, expected }) => {
          component.taskForm.patchValue(initial)
          submitButton.click()

          expect(emitted).toStrictEqual(expected.output)
        });

        it('should emit the values typed by the user in the html fields', () => {
          // manually set the values of the fields
          const root: HTMLFormElement = getHtmlRoot()

          typeInto(root, 'input-name-target', 'say hello to the cat')
          typeInto(root, 'input-description-target', 'i am the description')
          typeInto(root, 'input-status-target', TaskStatus.IN_REVIEW, 'change')

          submitButton.click()

          expect(emitted).toStrictEqual({
            name: 'say hello to the cat',
            description: 'i am the description',
            status: TaskStatus.IN_REVIEW
          } as TaskRessourceFormPayload)
        })
      })
    })
  })

  describe('validation', () => {
    beforeEach(() => {
      fixture.detectChanges()
    })

    describe.each(Object.keys(TASK_FORM_INVALID_CASES))('invalid cases for field %s', (control: string) => {

      it.each(TASK_FORM_INVALID_CASES[control as keyof TaskFormFields])('should be invalid $case', ({ value, error }) => {

        const group: FormGroup = component.taskForm
        const targetControl: FormControl  = group.controls[control as keyof TaskFormFields] as FormControl

        targetControl.setValue(value)
        group.updateValueAndValidity()
        fixture.detectChanges()

        expect(targetControl.hasError(error)).toBe(true)
      })
    })

    describe.each(Object.keys(TASK_FORM_VALID_CASES))('valid cases for field %s', (control: string) => {

      it.each(TASK_FORM_VALID_CASES[control as keyof TaskFormFields])('should be valid $case', ({ value }) => {

        const group: FormGroup = component.taskForm
        const targetControl: FormControl  = group.controls[control as keyof TaskFormFields] as FormControl

        targetControl.setValue(value)
        fixture.detectChanges()

        expect(targetControl.errors).toBeNull()
      })
    })
  })

  describe("html", () => {
    beforeEach(() => {
      fixture.detectChanges()
    })

    describe.each(TASK_FORM_CASES)('initial value ($name)', ({ initial, expected }) => {

      it('should set the fields values to the initial values', () => {
        component.taskForm.patchValue(initial)
        fixture.detectChanges()

        const html: HTMLFormElement = getHtmlRoot();

        const entries: [keyof TaskFormFields, string][] = Object.entries(TEST_ID_KEY_NAME_DICT) as [keyof TaskFormFields, string][]

        entries.forEach(([expectedObjKey, dataIdName]) => {
          const control: HTMLInputElement = html.querySelector(`[data-testid='${dataIdName}']`)!
          const expectedValue = (expected.fields[expectedObjKey] as string)

          if( null === expectedValue ) {
            expect(control).toBeNull()
          } else {
            expect(control!.value).toBe(String(expectedValue))
          }
        })
      });
    })

    describe('status select', () => {
      it('should render one option per status, in the TaskStatusOrder order', () => {
        const order: string[] = [...TaskStatusOrder]

        const root = getHtmlRoot();
        const options: NodeListOf<HTMLOptionElement> = root.querySelectorAll('[data-testid="input-status-target"] [data-testid="input-status-option"]')

        const allOptionValues: string[] = Array.from(options).map((el) => el.value)

        expect(order).toEqual(allOptionValues)
      })

      it('should display the status labels from the task service, in title case', () => {
        const options: HTMLOptionElement[] = Array.from(
          getHtmlRoot().querySelectorAll('[data-testid="input-status-option"]')
        )

        TaskStatusOrder.forEach((status, i) => {
          expect(options[i].textContent!.trim())
            .toBe(TITLE_CASE_TASK_STATUS_ENUM_DICT[status])
        })
      })
    })

    describe('user input', () => {
      it('should update the name control when typing in the name input', () => {
        const nameControl: FormControl = component.taskForm.controls.name
        expect(nameControl.getRawValue()).toBe('')

        typeInto(getHtmlRoot(), 'input-name-target', 'say hello to mom')

        expect(nameControl.getRawValue()).toBe('say hello to mom')
      })

      it('should update the description control when typing in the description textarea', () => {
        const descriptionControl: FormControl = component.taskForm.controls.description
        expect(descriptionControl.getRawValue()).toBe('')

        typeInto(getHtmlRoot(), 'input-description-target', 'give her some flowers')

        expect(descriptionControl.getRawValue()).toBe('give her some flowers')
      })

      it('should update the status control when selecting another option', () => {
        const statusControl: FormControl = component.taskForm.controls.status
        expect(statusControl.getRawValue()).toBe(TaskStatus.TODO)

        typeInto(getHtmlRoot(), 'input-status-target', TaskStatus.IN_PROGRESS, 'change')

        expect(statusControl.getRawValue()).toBe(TaskStatus.IN_PROGRESS)
      })
    })

    describe('error display', () => {
      it('should not display any error before the user interacts with the form', () => {
        // invalid values to enable difficulty and time fields (alongside their errors display)
        component.taskForm.controls.difficulty.setValue(999)
        component.taskForm.controls.time.setValue(999)

        expect(component.taskForm.invalid).toBe(true)

        TASK_FORM_ERROR_FIELDS_DATA_TEST_ID.forEach((field: string) => {
          const errorDisplay: HTMLElement = getHtmlRoot().querySelector(`[data-testid='${field}']`)!
          // See the 'input-error-display' component's HTML template
          expect(errorDisplay.querySelector('[data-testid="error-list"]')).toBeNull()
        })
      })

      it('should display the errors of the invalid fields after submitting an invalid form',() => {
        component.taskForm.patchValue({
          name: 'a', //min length
          description: 'a'.repeat(2100), //max length
          status: ('aaa' as TaskStatus) //enum validation
        })

        getHtmlRoot()
          .querySelector<HTMLButtonElement>('[data-testid="form-submit-button"]')!
          .click()

        fixture.detectChanges()

        const entries = Object.entries(TASK_FORM_ERROR_TEST_ID_FIELD) as [
          keyof TaskFormFields,
          typeof TASK_FORM_ERROR_FIELDS_DATA_TEST_ID[keyof typeof TASK_FORM_ERROR_FIELDS_DATA_TEST_ID]
        ][]

        entries.forEach(([field, testId]) => {
          const control = component.taskForm.controls[field]
          // just to be sure
          expect(control.invalid).toBe(true)

          const errorDisplay: HTMLElement = getHtmlRoot().querySelector(`[data-testid='${testId}']`)!
          const messages: string[] = Array.from(errorDisplay.querySelectorAll('[data-testid="error-list-item"]'))
            .map((li) => li.textContent!.trim())

          expect(messages).toEqual(getValidationMessages(control.errors!))
        })
      })

      it('should not display errors for valid fields after submitting an invalid form', () => {
        // description will be the only field that'll be invalid.
        component.taskForm.patchValue({
          name: 'a', // min length
          description: 'i am the description yay!', //max length
          status: TaskStatus.IN_REVIEW
        })

        getHtmlRoot()
          .querySelector<HTMLButtonElement>('[data-testid="form-submit-button"]')!
          .click()

        fixture.detectChanges()

        // guard: errors are actually displayed for the invalid field
        const nameErrorDisplay: HTMLElement = getHtmlRoot().querySelector(`[data-testid='input-name-error-display']`)!
        expect(nameErrorDisplay.querySelector('[data-testid="error-list"]')).not.toBeNull()

        const validCases: [keyof TaskFormFields, string][] = [
          ['description', 'input-description-error-display'],
          ['status', 'input-status-error-display'],
        ]

        validCases.forEach(([field, testId]) => {
          expect(component.taskForm.controls[field].valid).toBe(true)

          const errorDisplay: HTMLElement = getHtmlRoot().querySelector(`[data-testid='${testId}']`)!
          expect(errorDisplay.querySelector('[data-testid="error-list"]')).toBeNull()
        })
      })
    })
  })
});
