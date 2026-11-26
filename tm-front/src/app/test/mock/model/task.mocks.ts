import {SingleRawTask, Task} from "../../../core/model/task";
import {TaskStatus} from "../../../core/enum/model/task-status";

/** Server-side (raw) task where every nullable field has a value. */
export const FullRawTask: SingleRawTask = {
  id: 15,
  name: 'Walk the dog',
  description: 'Around the lake',
  status: TaskStatus.IN_PROGRESS,
  difficulty: 5,
  time: 3,
  createdAt: '2025-03-17T14:32:08Z',
  updatedAt: '2025-03-18T09:12:44Z',
}

/**
 * FullRawTask once mapped to an entity: nothing changes.
 * Written by hand (not computed with the mapper) so the tests really check the mapping.
 * @see FullRawTask
 */
export const FullTaskEntity: Task = {
  id: 15,
  name: 'Walk the dog',
  description: 'Around the lake',
  status: TaskStatus.IN_PROGRESS,
  difficulty: 5,
  time: 3,
  createdAt: '2025-03-17T14:32:08Z',
  updatedAt: '2025-03-18T09:12:44Z',
}

/** Server-side (raw) task where every nullable field is null. */
export const MinimalRawTask: SingleRawTask = {
  id: 16,
  name: 'Feed the cat',
  description: null,
  status: TaskStatus.TODO,
  difficulty: null,
  time: null,
  createdAt: '2025-03-17T14:32:08Z',
  updatedAt: null,
}

/**
 * MinimalRawTask once mapped to an entity: the nullable fields are absent.
 * @see MinimalRawTask
 */
export const MinimalTaskEntity: Task = {
  id: 16,
  name: 'Feed the cat',
  status: TaskStatus.TODO,
  createdAt: '2025-03-17T14:32:08Z',
}
