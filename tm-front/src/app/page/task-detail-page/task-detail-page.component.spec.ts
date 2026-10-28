import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TaskDetailPageComponent } from './task-detail-page.component';
import {TestProviders} from "../../test/test-providers";
import {TaskService} from "../../service/task.service";
import {NEVER, of} from "rxjs";
import {ActivatedRoute, Router} from "@angular/router";
import {
  TASK_DETAIL_NORMAL_TASK,
  TASK_DETAIL_ROUTE_ID,
} from "../task-create-page/task-create-page.component.mocks";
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
        RouterHelper.provideActivatedRoute({ id: TASK_DETAIL_ROUTE_ID })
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
      it.todo('should ask the user for deletion when clicking the button');
      it.todo('should not call the service to delete a task when the user declines to delete the task');
      it.todo('should call the back-end to delete the task when answering "yes" on the delete task alert');
      it.todo('should navigate to /task when the backend has deleted said task');
      it.todo('should not navigate to /task when the backend failed to delete said task');
    })
  })

  describe('html', () => {
    beforeEach(() => {
      fixture.detectChanges()
    })

    describe('rendering when task is present', () => {
      it.todo('should display the correct informations on the given task');
      it.todo('should not display a description if there is no description present');
      it.todo('should not display "updated at" if the task was not updated since it was created');
    })
  })
});
