import {inject, Injectable, signal} from "@angular/core";
import {HttpClient} from "@angular/common/http";
import {SingleRawTask, TaskRawServerResponse} from "../core/model/task";
import {SERVER_PORT} from "../consts";
import {Observable, tap} from "rxjs";
import {TaskStatus, TaskStatusOrder} from "../core/enum/model/task-status";
import {TaskRessourceFormPayload} from "../component/task/task-ressource-form/task-ressource-form.component";

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private http: HttpClient = inject(HttpClient);
  public readonly url = `http://localhost:${SERVER_PORT}`

  public tasksResponse = signal<TaskRawServerResponse | undefined>(undefined)
  public singleTaskResponse = signal<SingleRawTask | undefined>(undefined)

  public getAllTasks(): Observable<TaskRawServerResponse> {
    return this.http.get<TaskRawServerResponse>(`${this.url}/task`).pipe(
      tap(res => this.tasksResponse.set(res))
    )
  }

  public getOneTask(id: number): Observable<SingleRawTask> {
    return this.http.get<SingleRawTask>(`${this.url}/task/${id}`).pipe(
      tap(res => this.singleTaskResponse.set(res))
    )
  }

  public createTask(task: TaskRessourceFormPayload): Observable<SingleRawTask> {
    return this.http.post<SingleRawTask>(`${this.url}/task`, task)
  }

  public updateTask(id: number, task: TaskRessourceFormPayload): Observable<SingleRawTask> {
    return this.http.put<SingleRawTask>(`${this.url}/task/${id}`, task)
  }

  public deleteOneTask(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/task/${id}`)
  }

  /**
   * TaskStatus -> string
   * @param status
   */
  public getTaskStatusString(status: TaskStatus): string {
    switch (status) {
      case TaskStatus.TODO:
        return 'todo';
      case TaskStatus.IN_PROGRESS:
        return 'in progress';
      case TaskStatus.IN_REVIEW:
        return 'in review'
      case TaskStatus.DONE:
        return 'done';
    }
  }

  /**
   * string -> TaskStatus (or undefined if the string doesn't match any)
   */
  public getTaskStatusEnumFromStr(status: string): TaskStatus | undefined {
    const res = Object.entries(TaskStatus)
      .find(([_, str]) => str === status)

    if( undefined === res ) {
      return undefined;
    }

    return res[0] as TaskStatus
  }
}
