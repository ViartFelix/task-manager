import { Routes } from '@angular/router';
import {TasksPageComponent} from "./page/tasks-page/tasks-page.component";
import {TaskDetailPageComponent} from "./page/task-detail-page/task-detail-page.component";
import {TaskCreatePageComponent} from "./page/task-create-page/task-create-page.component";
import {TaskUpdatePageComponent} from "./page/task-update-page/task-update-page.component";
import {LoginPageComponent} from "./page/login-page/login-page.component";
import {RegisterPageComponent} from "./page/register-page/register-page.component";

export const routes: Routes = [
  {
    path: 'task',
    component: TasksPageComponent,
    title: 'All tasks',
  },
  {
    path: 'task/create',
    component: TaskCreatePageComponent,
    title: 'Create a new task'
  },
  {
    path: 'task/:id',
    component: TaskDetailPageComponent,
    title: 'Task details.'
  },
  {
    path: 'task/:id/update',
    component: TaskUpdatePageComponent,
    title: 'Update task.'
  },
  {
    path: 'login',
    component: LoginPageComponent,
    title: 'Login !'
  },
  {
    path: 'register',
    component: RegisterPageComponent,
    title: 'Register !'
  },
  { // Test line.
    path: '',
    redirectTo: '/task',
    pathMatch: 'full'
  }
];
