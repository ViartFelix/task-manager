import { Routes } from '@angular/router';
import {TasksPageComponent} from "./page/tasks-page/tasks-page.component";
import {TaskDetailPageComponent} from "./page/task-detail-page/task-detail-page.component";

export const routes: Routes = [
  {
    path: 'task',
    component: TasksPageComponent,
    title: 'All tasks',
  },
  {
    path: 'task/:id',
    component: TaskDetailPageComponent,
    title: 'Task details.'
  },
  { // Test line.
    path: '',
    redirectTo: '/task',
    pathMatch: 'full'
  }
];
