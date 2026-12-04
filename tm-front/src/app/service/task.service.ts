import {inject, Injectable} from "@angular/core";
import {HttpClient} from "@angular/common/http";
import {SingleRawTask, TaskRawServerResponse} from "../core/model/task";
import {environment} from "../../environments/environment";
import {Observable} from "rxjs";
import {TaskStatus} from "../core/enum/model/task-status";
import {TaskRessourceFormPayload} from "../component/task/task-ressource-form/task-ressource-form.component";

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private http: HttpClient = inject(HttpClient);
  public readonly url = `${environment.api.url}/task`

  public getAllTasks(): Observable<TaskRawServerResponse> {
    return this.http.get<TaskRawServerResponse>(this.url)
  }

  public getOneTask(id: number): Observable<SingleRawTask> {
    return this.http.get<SingleRawTask>(`${this.url}/${id}`)
  }

  public createTask(task: TaskRessourceFormPayload): Observable<SingleRawTask> {
    return this.http.post<SingleRawTask>(this.url, task)
  }

  public updateTask(id: number, task: TaskRessourceFormPayload): Observable<SingleRawTask> {
    return this.http.put<SingleRawTask>(`${this.url}/${id}`, task)
  }

  public deleteOneTask(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`)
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
      default:
        return 'unknown';
    }
  }

  /**
   * string -> TaskStatus (or undefined if the string doesn't match any)
   */
  public getTaskStatusEnumFromStr(status: string): TaskStatus | undefined {
    const regexReplacement: RegExp = new RegExp('[\\s\\-]', 'g')
    status = status.replace(regexReplacement, '_')

    const res = Object.entries(TaskStatus)
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      .find(([_, str]) => str.toLowerCase() === status.toLowerCase())

    if( undefined === res ) {
      return undefined;
    }

    return res[0] as TaskStatus
  }
}
