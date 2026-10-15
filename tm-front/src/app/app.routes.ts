import { Routes } from '@angular/router';
import {TasksPageComponent} from "./page/tasks-page/tasks-page.component";

export const routes: Routes = [
  {
    path: 'task',
    component: TasksPageComponent,
    title: 'All tasks',
  },
  {
    path: '',
    redirectTo: '/task',
    pathMatch: 'full'
  }
];
