import {ComponentFixture, TestBed} from '@angular/core/testing';
import {TaskCreatePageComponent} from './task-create-page.component';
import {TestProviders} from "../../test/test-providers";
import {TaskService} from "../../service/task.service";
import {Router, RouterLink} from "@angular/router";
import {
  MockedTaskRessourceFormComponent,
  TASK_FORM_OUTPUT_CASES, TASK_FORM_SUBMITTED_DATA,
  TASK_SERVICE_RETURNED_CREATED_DATA
} from "./task-create-page.component.mocks";
import {
  TaskRessourceFormComponent,
} from "../../component/task/task-ressource-form/task-ressource-form.component";
import {By} from "@angular/platform-browser";
import {NEVER, of, throwError} from "rxjs";

describe('TaskCreatePageComponent', () => {
  let component: TaskCreatePageComponent;
  let fixture: ComponentFixture<TaskCreatePageComponent>;
  let taskService: TaskService;
  let router: Router;

  /** Returns the mocked task form. */
  const getMockedTaskForm = (): MockedTaskRessourceFormComponent =>
    fixture.debugElement.query(By.directive(MockedTaskRessourceFormComponent)).componentInstance

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskCreatePageComponent, MockedTaskRessourceFormComponent],
      providers: [...TestProviders],
    })
    .overrideComponent(TaskCreatePageComponent, {
      remove: { imports: [TaskRessourceFormComponent] },
      add: { imports: [MockedTaskRessourceFormComponent] }
    })
    .compileComponents();

    taskService = TestBed.inject(TaskService)
    router = TestBed.inject(Router)

    fixture = TestBed.createComponent(TaskCreatePageComponent);
    component = fixture.componentInstance;

  });

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('methods', () => {
    describe('task form submits', () => {
      let routerSpy: jest.SpyInstance;
      let serviceSpy: jest.SpyInstance

      beforeEach(() => {
        routerSpy = jest.spyOn(router, 'navigate')
        serviceSpy = jest.spyOn(taskService, 'createTask')
      })

      it.each(TASK_FORM_OUTPUT_CASES)('should pass the correct form data to the service upon call ($caseName)', ( { data } ) => {
        serviceSpy.mockReturnValue(NEVER)
        fixture.detectChanges()

        getMockedTaskForm().taskSubmit.emit(data)

        expect(serviceSpy).toHaveBeenCalledTimes(1)
        expect(serviceSpy).toHaveBeenCalledWith(data)
      })

      it('should navigate to the created task upon successful creation', () => {
        serviceSpy.mockReturnValue(of(TASK_SERVICE_RETURNED_CREATED_DATA))
        fixture.detectChanges()

        getMockedTaskForm().taskSubmit.emit(TASK_FORM_SUBMITTED_DATA)

        expect(routerSpy).toHaveBeenCalledTimes(1)
        expect(routerSpy).toHaveBeenCalledWith(['task', TASK_SERVICE_RETURNED_CREATED_DATA.id])
      })

      it('should not navigate to any page when the task creation encountered an error', () => {
        serviceSpy.mockReturnValue(throwError(() => new Error('Failed to create the task.')))
        fixture.detectChanges()

        // to not display the error in the test console
        jest.spyOn(console, 'warn').mockImplementation(() => {})

        getMockedTaskForm().taskSubmit.emit(TASK_FORM_SUBMITTED_DATA)

        expect(serviceSpy).toHaveBeenCalled()
        expect(routerSpy).not.toHaveBeenCalled()
      })
    })
  })

  describe("html", () => {
    describe('go back link', () => {
      it('should link to the parent route', () => {
        fixture.detectChanges()

        const link = fixture.debugElement.query(By.directive(RouterLink))

        expect(link).toBeTruthy()
        expect(link.nativeElement.textContent.trim()).toBe('Go Back')
        expect(link.nativeElement.getAttribute('routerLink')).toBe('../')
      });
    })

    describe('task ressource form', () => {
      it('should not pass any data to the task ressource form', () => {
        fixture.detectChanges()
        expect(getMockedTaskForm().initial()).toBeUndefined()
      })
    })
  })
});
