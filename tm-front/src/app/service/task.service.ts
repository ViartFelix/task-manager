import {inject, Injectable, signal} from "@angular/core";
import {HttpClient} from "@angular/common/http";
import {TaskRawServerResponse} from "../core/model/task";
import {SERVER_PORT} from "../consts";
import {Observable, tap} from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private http: HttpClient = inject(HttpClient);
  public tasksResponse = signal<TaskRawServerResponse | undefined>(undefined)
  readonly url = `http://localhost:${SERVER_PORT}/task`

  public getAllTasks(): Observable<TaskRawServerResponse> {
    return this.http.get<TaskRawServerResponse>(this.url).pipe(
      tap(res => this.tasksResponse.set(res))
    )
  }
}
