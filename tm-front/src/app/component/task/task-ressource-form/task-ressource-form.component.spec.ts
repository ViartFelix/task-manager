import {ComponentFixture, TestBed} from '@angular/core/testing';
import {
  TaskRessourceFormComponent,
  TaskRessourceFormPayload
} from './task-ressource-form.component';
import {TestProviders} from "../../../test/test-providers";
import {OutputRefSubscription} from "@angular/core";
import {FormControl, FormGroup} from "@angular/forms";
import {
  DEFAULT_FIELDS_VALUES_DICT,
  TASK_FORM_CASES, TASK_FORM_INVALID_CASES, TASK_FORM_VALID_CASES,
  TaskFormFields,
  TEST_ID_KEY_NAME_DICT
} from './task-ressource-form.component.mocks';
import {TaskStatus} from "../../../core/enum/model/task-status";
import {typeInto} from "../../../test/helper/dom-helpers";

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
    it.todo('should not update the form when the initial input changes after init')

    describe('without an initial input', () => {
      it('should use the default values (empty name and description, TODO status)', () => {
        const group = component.taskForm

        const entries = Object.entries(DEFAULT_FIELDS_VALUES_DICT) as [keyof TaskFormFields, any][]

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

    describe.each(TASK_FORM_CASES)
    ('initial values ($name)', ({ initial, expected }) => {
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
        it.each(TASK_FORM_CASES)
        ('should emit the correct data ($name)', ({ initial, expected }) => {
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

    describe.each(Object.keys(TASK_FORM_INVALID_CASES))
    ('invalid cases for field %s', (control: string) => {

      it.each(TASK_FORM_INVALID_CASES[control as keyof TaskFormFields])
      ('should be invalid $case', ({ value, error }) => {

        const group: FormGroup = component.taskForm
        const targetControl: FormControl  = group.controls[control as keyof TaskFormFields] as FormControl

        targetControl.setValue(value)
        group.updateValueAndValidity()
        fixture.detectChanges()

        expect(targetControl.hasError(error)).toBe(true)
      })
    })

    describe.each(Object.keys(TASK_FORM_VALID_CASES))
    ('valid cases for field %s', (control: string) => {

      it.each(TASK_FORM_VALID_CASES[control as keyof TaskFormFields])
      ('should be valid $case', ({ value }) => {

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

    describe.each(TASK_FORM_CASES)
    ('initial value ($name)', ({ initial, expected }) => {

      it('should set the fields values to the initial values', () => {
        component.taskForm.patchValue(initial)
        fixture.detectChanges()

        const html: HTMLFormElement = getHtmlRoot();

        const entries: [keyof TaskFormFields, string][] = Object.entries(TEST_ID_KEY_NAME_DICT) as [keyof TaskFormFields, string][]

        entries.forEach(([expectedObjKey, dataIdName]) => {
          const control: HTMLInputElement = html.querySelector(`[data-testid='${dataIdName}']`)!
          const expectedValue = (expected.fields[expectedObjKey] as string)
          expect(control.value).toBe(expectedValue ?? '')
        })
      });
    })

    describe('status select', () => {
      it.todo('should render one option per status, in the TaskStatusOrder order')
      it.todo('should display the status labels from the task service, in title case')
    })

    describe('user input', () => {
      it.todo('should update the name control when typing in the name input')
      it.todo('should update the description control when typing in the description textarea')
      it.todo('should update the status control when selecting another option')
    })

    describe('error display', () => {
      it.todo('should not display any error before the user interacts with the form')
      it.todo('should display the errors of the invalid fields after submitting an invalid form')
      it.todo('should not display errors for valid fields after submitting an invalid form')
    })
  })
});
