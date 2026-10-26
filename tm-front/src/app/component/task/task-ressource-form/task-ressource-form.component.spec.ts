import {ComponentFixture, TestBed} from '@angular/core/testing';

import {TaskRessourceFormComponent, TaskRessourceFormInputPayload} from './task-ressource-form.component';
import {TestProviders} from "../../../test/test-providers";
import {TaskStatus} from "../../../core/enum/model/task-status";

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

  describe("methods", () => {
    /* Un-comment when writing the tests (creates errors while there are no tests present.)
    beforeEach(() => {
      fixture.detectChanges();
    })
     */
  })

  describe("on creation", () => {
    describe.each<{name: string, initial: TaskRessourceFormInputPayload}>([
      {
        name: 'without a description',
        initial: {
          name: 'i am a task !',
          status: TaskStatus.TODO,
        }
      }, {
        name: 'with a valid description',
        initial: {
          name: 'i am another task !',
          status: TaskStatus.IN_REVIEW,
          description: 'I am a description, hello !',
        }
      }
    ])('initial values ($name)', ({ initial }) => {
      beforeEach(() => {
        fixture.componentRef.setInput('initial', initial)
        fixture.detectChanges()
      })

      it(`should set the initial values on the form group`, () => {
        expect(component.taskForm.getRawValue()).toEqual({
          ...initial,
          description: initial.description ?? ''
        })
      });


      it('should update the html form values', () => {
        const root: HTMLFormElement = getHtmlRoot();

        const nameInput: HTMLInputElement = root.querySelector('[data-testid="input-name-target"]')!
        expect(nameInput.value).toBe(initial.name)

        const descriptionInput: HTMLTextAreaElement = root.querySelector('[data-testid="input-description-target"]')!
        expect(descriptionInput.value).toBe(initial.description ?? '')

        const statusInput: HTMLSelectElement = root.querySelector('[data-testid="input-status-target"]')!
        expect(statusInput.value).toBe(initial.status)
      });
    })
  })

  describe('output', () => {
    /* Un-comment when writing the tests (creates errors while there are no tests present.)
    beforeEach(() => {
      fixture.detectChanges();
    })
     */

    describe('on submit', () => {

    })
  })

  describe("html", () => {
    /* Un-comment when writing the tests (creates errors while there are no tests present.)
    beforeEach(() => {
      fixture.detectChanges();
    })
     */
  })
});
