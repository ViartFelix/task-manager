import {Injectable} from "@angular/core";
import {SingleRawTask, Task} from "../../model/task";
import {nullIfUndefined, undefinedIfNull} from "../../util/type-utils";

@Injectable({
  providedIn: 'root'
})
export default class TaskMapper {

  public toTask(task: SingleRawTask): Task {
    return {
      ...task,
      description: undefinedIfNull(task.description),
      difficulty: undefinedIfNull(task.difficulty),
      time: undefinedIfNull(task.time),
      updatedAt: undefinedIfNull(task.updatedAt),
    }
  }

  public toRawTask(task: Task): SingleRawTask {
    return {
      ...task,
      description: nullIfUndefined(task.description),
      difficulty: nullIfUndefined(task.difficulty),
      time: nullIfUndefined(task.time),
      updatedAt: nullIfUndefined(task.updatedAt),
    }
  }
}
