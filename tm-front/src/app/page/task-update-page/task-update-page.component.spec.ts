import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TaskUpdatePageComponent } from './task-update-page.component';
import {TestProviders} from "../../test/test-providers";
import {By} from "@angular/platform-browser";
import {NavigationExtras, Router, RouterLink} from "@angular/router";
import {TaskService} from "../../service/task.service";
import {
  TaskRessourceFormComponent,
  TaskRessourceFormPayload
} from "../../component/task/task-ressource-form/task-ressource-form.component";
import {
  MockedTaskRessourceFormComponent,
  TASK_SERVICE_UPDATED_DATA,
  TASK_UPDATE_ROUTE_ID, UPDATE_TASK_FORM_SUBMITTED_DATA, UPDATE_TASK_INITIAL_DATA, UPDATE_TASK_INITIAL_ENTITY
} from "./task-update-page.component.mocks";
import {RouterHelper} from "../../test/helper/router-helper";
import {NEVER, Observable, of, Subject, throwError} from "rxjs";
import {SingleRawTask} from "../../core/model/task";
import {DebugElement} from "@angular/core";

describe('TaskUpdatePageComponent', () => {
  let component: TaskUpdatePageComponent;
  let fixture: ComponentFixture<TaskUpdatePageComponent>;
  let router: Router;
  let taskService: TaskService

  const getHtmlRoot = (): HTMLDivElement => fixture.nativeElement as HTMLDivElement

  const getMockedTaskForm = (): MockedTaskRessourceFormComponent | null => {
    const queryResult: DebugElement = fixture.debugElement.query(By.directive(MockedTaskRessourceFormComponent))

    return queryResult
      ? queryResult.componentInstance
      : null
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskUpdatePageComponent],
      providers: [
        ...TestProviders,
        RouterHelper.provideActivatedRoute({id: TASK_UPDATE_ROUTE_ID})
      ],
    })
      .overrideComponent(TaskUpdatePageComponent, {
        remove: {imports: [TaskRessourceFormComponent]},
        add: {imports: [MockedTaskRessourceFormComponent]}
      })
      .compileComponents();

    taskService = TestBed.inject(TaskService)
    router = TestBed.inject(Router)

    fixture = TestBed.createComponent(TaskUpdatePageComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe("on init", () => {
    let serviceSpy: jest.SpyInstance<Observable<SingleRawTask>, [id: number]>;

    beforeEach(() => {
      serviceSpy = jest.spyOn(taskService, 'getOneTask')
    })

    describe("component data", () => {
      it('should call the service to fetch the target task', () => {
        serviceSpy.mockReturnValue(NEVER)
        fixture.detectChanges()

        expect(serviceSpy).toHaveBeenCalledTimes(1)
        expect(serviceSpy).toHaveBeenCalledWith(TASK_UPDATE_ROUTE_ID)
      });

      it("should update the component's stored task upon successful retrieval", () => {
        serviceSpy.mockReturnValue(of(UPDATE_TASK_INITIAL_DATA))
        fixture.detectChanges()

        expect(component.task()).not.toBeUndefined()
        expect(component.task()).toEqual(UPDATE_TASK_INITIAL_ENTITY)
      });
    })

    describe("loading", () => {
      it('should display a "loading" text while the task is being fetched.', () => {
        serviceSpy.mockReturnValue(NEVER)
        fixture.detectChanges()

        const wrapper: HTMLElement | null = getHtmlRoot()
          .querySelector('[data-testid="task-update-loading-wrapper"]')

        expect(wrapper).not.toBeNull()
        expect(wrapper!.textContent!.trim().toLowerCase()).toContain('loading')
      })

      it('should not display a "loading" when the task was successfully loaded.', () => {
        serviceSpy.mockReturnValue(of(UPDATE_TASK_INITIAL_DATA))
        fixture.detectChanges()

        const html: HTMLDivElement = getHtmlRoot()
        const wrapper: HTMLElement | null = html.querySelector('[data-testid="task-update-loading-wrapper"]')

        expect(wrapper).toBeNull()
        expect(html.textContent!.trim().toLowerCase()).not.toContain('loading')
      })
    })

    describe("task form", () => {
      it('should render the task form when the task has been fetched', () => {
        serviceSpy.mockReturnValue(of(UPDATE_TASK_INITIAL_DATA))
        fixture.detectChanges()

        const html: HTMLDivElement = getHtmlRoot()
        const form: HTMLFormElement | null = html.querySelector('[data-testid="task-update-form"]')

        expect(form).not.toBeNull()
        expect(getMockedTaskForm()).not.toBeNull()
      })

      it('should not render the task form when the task is loading', () => {
        serviceSpy.mockReturnValue(NEVER)
        fixture.detectChanges()

        const html: HTMLDivElement = getHtmlRoot()
        const form: HTMLFormElement | null = html.querySelector('[data-testid="task-update-form"]')

        expect(form).toBeNull()
        expect(getMockedTaskForm()).toBeNull()
      })
    })
  })

  describe("task form", () => {
    let serviceSpy: jest.SpyInstance<Observable<SingleRawTask>, [id: number, task: TaskRessourceFormPayload]>
    let routerSpy: jest.SpyInstance<Promise<boolean>, [commands: (string | number)[], extras?: NavigationExtras | undefined]>

    beforeEach(() => {
      // the fetched task
      jest.spyOn(taskService, 'getOneTask').mockReturnValue(of(UPDATE_TASK_INITIAL_DATA))
      serviceSpy = jest.spyOn(taskService, 'updateTask')

      routerSpy = jest.spyOn(router, 'navigate')
    })

    describe("output", () => {
      it('should call the service to update the task with the correct data and id', () => {
        serviceSpy.mockReturnValue(of(TASK_SERVICE_UPDATED_DATA))
        fixture.detectChanges()

        getMockedTaskForm()!.taskSubmit.emit(UPDATE_TASK_FORM_SUBMITTED_DATA)

        expect(serviceSpy).toHaveBeenCalledTimes(1)
        // the correct ID with the correct data
        expect(serviceSpy).toHaveBeenCalledWith(UPDATE_TASK_INITIAL_DATA.id, UPDATE_TASK_FORM_SUBMITTED_DATA)
      })

      it('should not call the router when the task update from the service throws an error', () => {
        jest.spyOn(console, 'warn').mockImplementation(() => {})

        serviceSpy.mockReturnValue(throwError(() => new Error('Unknown error when updating.')))
        fixture.detectChanges()

        getMockedTaskForm()!.taskSubmit.emit(UPDATE_TASK_FORM_SUBMITTED_DATA)

        expect(serviceSpy).toHaveBeenCalled()
        expect(routerSpy).not.toHaveBeenCalled()
      })

      it('should redirect to the details page of the task when successfully updating the task', () => {
        serviceSpy.mockReturnValue(of(TASK_SERVICE_UPDATED_DATA))
        fixture.detectChanges()

        getMockedTaskForm()!.taskSubmit.emit(UPDATE_TASK_FORM_SUBMITTED_DATA)

        expect(routerSpy).toHaveBeenCalledTimes(1)
        expect(routerSpy).toHaveBeenCalledWith(['task', TASK_UPDATE_ROUTE_ID])
      })
    })

    describe("initial state", () => {
      it('should pass to the form the correct task data', () => {
        fixture.detectChanges()

        expect(getMockedTaskForm()!.initial()).toEqual(UPDATE_TASK_INITIAL_ENTITY)
      })
    })
  })

  describe('html', () => {
    describe('go back link', () => {
      beforeEach(() => {
        fixture.detectChanges()
      })

      it('should link to the parent route', () => {
        const link = fixture.debugElement.query(By.directive(RouterLink))

        expect(link).toBeTruthy()
        expect(link.nativeElement.textContent.trim()).toBe('Go Back')
        expect(link.nativeElement.getAttribute('routerLink')).toBe('../')
      });
    })

    describe("dynamic rendering", () => {
      it('should hide the loading and show the form when the task finished loading', () => {
        const task$ = new Subject<SingleRawTask>()
        jest.spyOn(taskService, 'getOneTask').mockReturnValue(task$)
        fixture.detectChanges()

        const html: HTMLDivElement = getHtmlRoot()

        // while loading
        expect(html.querySelector('[data-testid="task-update-loading-wrapper"]')).not.toBeNull()
        expect(html.querySelector('[data-testid="task-update-form"]')).toBeNull()
        expect(getMockedTaskForm()).toBeNull()

        task$.next(UPDATE_TASK_INITIAL_DATA)
        fixture.detectChanges()

        // once loaded
        expect(html.querySelector('[data-testid="task-update-loading-wrapper"]')).toBeNull()
        expect(html.querySelector('[data-testid="task-update-form"]')).not.toBeNull()
        expect(getMockedTaskForm()).not.toBeNull()
      });
    })
  })
});
