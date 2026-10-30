import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TasksPageComponent } from './tasks-page.component';
import {TestProviders} from "../../test/test-providers";
import {MockedTaskTableComponent, TASKS_PAGE_MOCKED_SERVICE_TASKS} from "./tasks-page.component.mocks";
import {TaskTableComponent} from "../../component/task/task-table/task-table.component";
import {By} from "@angular/platform-browser";
import {NEVER, of} from "rxjs";
import {TaskService} from "../../service/task.service";
import {DebugElement} from "@angular/core";

describe('TasksPageComponent', () => {
  let component: TasksPageComponent;
  let fixture: ComponentFixture<TasksPageComponent>;
  let taskService: TaskService;

  const getMockedTaskTable = (): MockedTaskTableComponent | null => {
    const queryResult: DebugElement = fixture.debugElement.query(By.directive(MockedTaskTableComponent))

    return queryResult
      ? queryResult.componentInstance
      : null
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TasksPageComponent, MockedTaskTableComponent],
      providers: [...TestProviders],
    })
    .overrideComponent(TasksPageComponent, {
      remove: { imports: [TaskTableComponent] },
      add: { imports: [MockedTaskTableComponent] }
    })
    .compileComponents();

    taskService = TestBed.inject(TaskService)
    fixture = TestBed.createComponent(TasksPageComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    jest.resetAllMocks()
  })

  it('should create', () => {
    jest.spyOn(taskService, 'getAllTasks').mockReturnValue(NEVER)
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('on init', () => {
    describe('data fetch', () => {
      it('should fetch tasks data from the service', () => {
        const spy = jest.spyOn(taskService, 'getAllTasks').mockReturnValue(of([]))

        fixture.detectChanges()

        expect(spy).toHaveBeenCalledTimes(1)
      });

      describe('while loading', () => {
        beforeEach(() => {
          jest.spyOn(taskService, 'getAllTasks').mockReturnValue(NEVER)
          fixture.detectChanges()
        })

        it('should display a "loading" while fetching the data', () => {
          expect(fixture.nativeElement!.textContent!)
            .toContain('Loading tasks...')
        });

        it('should not display the task table while loading', () => {
          expect(getMockedTaskTable()).toBeNull()
        });
      })
    })
  })

  describe('after init', () => {
    describe('child components', () => {
      describe('app-task-table', () => {
        describe('after data fetch', () => {
          it('should pass the fetched data to the task table', () => {
            jest.spyOn(taskService, 'getAllTasks').mockReturnValue(of(TASKS_PAGE_MOCKED_SERVICE_TASKS))
            fixture.detectChanges()

            expect(getMockedTaskTable()!.tasks()).toEqual(TASKS_PAGE_MOCKED_SERVICE_TASKS)
          });
        })
      })
    })
  })
});
