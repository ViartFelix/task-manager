import {inject, Injectable, signal} from "@angular/core";
import {HttpClient} from "@angular/common/http";
import {SingleRawTask, TaskRawServerResponse} from "../core/model/task";
import {SERVER_PORT} from "../consts";
import {Observable, tap} from "rxjs";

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
}
