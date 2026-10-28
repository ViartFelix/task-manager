import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TaskDetailPageComponent } from './task-detail-page.component';
import {TestProviders} from "../../test/test-providers";
import {TaskService} from "../../service/task.service";
import {NEVER, Observable, of, throwError} from "rxjs";
import {ActivatedRoute, Router} from "@angular/router";
import {
  getDataTestIdValueMapFromTask,
  TASK_DETAIL_NORMAL_TASK,
  TASK_DETAIL_ROUTE_ID,
} from "./task-detail-page.component.mocks";
import {RouterHelper} from "../../test/helper/router-helper";

describe('TaskDetailPageComponent', () => {
  let component: TaskDetailPageComponent;
  let fixture: ComponentFixture<TaskDetailPageComponent>;
  let taskService: TaskService;
  let router: Router;
  let activatedRoute: ActivatedRoute

  /** Returns the HTML root of the component */
  const getHtmlRoot = (): HTMLDivElement => fixture.nativeElement as HTMLDivElement

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskDetailPageComponent],
      providers: [
        ...TestProviders,
        RouterHelper.provideActivatedRoute({id: TASK_DETAIL_ROUTE_ID})
      ],
    })
      .compileComponents();

    taskService = TestBed.inject(TaskService)
    router = TestBed.inject(Router)
    activatedRoute = TestBed.inject(ActivatedRoute)

    fixture = TestBed.createComponent(TaskDetailPageComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    jest.resetAllMocks()
  })

  it('should create', () => {
    jest.spyOn(taskService, 'getOneTask').mockReturnValue(NEVER)
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('on init', () => {
    describe('data fetch', () => {
      it('should fetch data with the correct id from the backend via the service', () => {
        const spyService = jest.spyOn(taskService, 'getOneTask').mockReturnValue(NEVER)
        fixture.detectChanges()

        expect(spyService).toHaveBeenCalledTimes(1)
        expect(spyService).toHaveBeenCalledWith(TASK_DETAIL_ROUTE_ID)
      });

      describe('while loading', () => {
        it('should display a "loading" while the data is being fetched', () => {
          jest.spyOn(taskService, 'getOneTask').mockReturnValue(NEVER)
          fixture.detectChanges()

          const html = getHtmlRoot();

          const loadingWrapper = html.querySelector('[data-testid="task-details-loading"]')
          expect(loadingWrapper).not.toBeNull()
          expect(loadingWrapper!.textContent?.trim().toLowerCase()).toContain('loading...')

          expect(html.querySelector('[data-testid="task-details-loaded"]')).toBeNull()
        });

        it('should not display a "loading" when the data has been fetched', () => {
          jest.spyOn(taskService, 'getOneTask').mockReturnValue(of(TASK_DETAIL_NORMAL_TASK))
          fixture.detectChanges()

          const html = getHtmlRoot();

          expect(html.querySelector('[data-testid="task-details-loading"]')).toBeNull()
          expect(html.querySelector('[data-testid="task-details-loaded"]')).not.toBeNull()
        });
      })
    })
  })

  describe("methods", () => {
    describe("delete task button", () => {
      let deleteButton: HTMLButtonElement;
      let taskServiceDeleteSpy: jest.SpyInstance;
      let routerSpy: jest.SpyInstance

      beforeEach(() => {
        deleteButton = getHtmlRoot().querySelector('[data-testid="task-delete-button"]')!
        taskServiceDeleteSpy = jest.spyOn(taskService, 'deleteOneTask').mockReturnValue(of(void 0))
        routerSpy = jest.spyOn(router, 'navigate')

        jest.spyOn(taskService, 'getOneTask').mockReturnValue(of(TASK_DETAIL_NORMAL_TASK))
      })

      it('should ask the user for deletion when clicking the button', () => {
        const windowSpy = window.confirm = jest.fn().mockImplementation(() => false)
        fixture.detectChanges()

        deleteButton.click()

        expect(windowSpy).toHaveBeenCalledTimes(1)
      });

      it('should not call the service to delete a task when the user declines to delete the task', () => {
        window.confirm = jest.fn().mockImplementation(() => false)
        fixture.detectChanges()

        deleteButton.click()

        expect(taskServiceDeleteSpy).not.toHaveBeenCalled()
      });

      it('should call the service to delete the task when answering "yes" on the delete task alert', () => {
        window.confirm = jest.fn().mockImplementation(() => true)
        fixture.detectChanges()

        deleteButton.click()

        expect(taskServiceDeleteSpy).toHaveBeenCalledTimes(1)

        // The expected param is not the mocked Task id (in the "TaskService.getOneTask" mock)
        // because in real conditions the id stored in the component's "id" property is the same as what the back-end
        // will answer. Thus, the expected ID in this assertion is the route param id and not the mocked Task ID
        expect(taskServiceDeleteSpy).toHaveBeenCalledWith(TASK_DETAIL_ROUTE_ID)
      });

      it('should navigate to /task when the backend has deleted said task', () => {
        window.confirm = jest.fn().mockImplementation(() => true)

        fixture.detectChanges()
        deleteButton.click()

        expect(routerSpy).toHaveBeenCalledTimes(1)
        expect(routerSpy).toHaveBeenCalledWith(['task'])
      });

      it('should not navigate to /task when the backend failed to delete said task', () => {
        window.confirm = jest.fn().mockImplementation(() => true)
        taskServiceDeleteSpy.mockReturnValue(throwError(() => new Error('Failed to delete the task.')))

        // to not display the error in the test console
        jest.spyOn(console, 'error').mockImplementation(() => {})

        fixture.detectChanges()
        deleteButton.click()

        expect(taskServiceDeleteSpy).toHaveBeenCalledTimes(1)
        expect(routerSpy).not.toHaveBeenCalled()
      });
    })
  })

  describe('html', () => {
    describe('rendering when the task is fetched', () => {
      const getDataTestIdNodeText = (testId: string): string =>
        getHtmlRoot().querySelector(`[data-testid="${testId}"]`)!.innerHTML.trim()

      it('should display the correct informations on the given task', () => {
        const target = TASK_DETAIL_NORMAL_TASK

        jest.spyOn(taskService, 'getOneTask').mockReturnValue(of(target))
        fixture.detectChanges()

        Object.entries(getDataTestIdValueMapFromTask(target)).forEach(([testId, expectedValue]) => {
          const result = getDataTestIdNodeText(testId)

          expect(result.length).toBeGreaterThan(1)
          expect(result).toBe(expectedValue)
        })
      });

      it.each([
        {field: 'description', wrapperTestId: 'task-details-description-wrapper'},
        {field: 'updatedAt', wrapperTestId: 'task-details-updatedAt-wrapper'},
      ] as const)('should not display "$field" if the task has no $field', ({field, wrapperTestId}) => {
        const target = {
          ...TASK_DETAIL_NORMAL_TASK,
        }
        delete target[field]

        jest.spyOn(taskService, 'getOneTask').mockReturnValue(of(target))
        fixture.detectChanges()

        expect(getHtmlRoot().querySelector(`[data-testid="${wrapperTestId}"]`)).toBeNull()
      });
    })
  })
});
