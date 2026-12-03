import { Routes } from '@angular/router';
import {TasksPageComponent} from "./page/tasks-page/tasks-page.component";
import {TaskDetailPageComponent} from "./page/task-detail-page/task-detail-page.component";
import {TaskCreatePageComponent} from "./page/task-create-page/task-create-page.component";
import {TaskUpdatePageComponent} from "./page/task-update-page/task-update-page.component";
import {LoginPageComponent} from "./page/login-page/login-page.component";
import {RegisterPageComponent} from "./page/register-page/register-page.component";
import {authenticatedGuard} from "./guard/authenticated.guard";
import {guestGuard} from "./guard/guest.guard";
import {AppComponent} from "./app.component";

export const routes: Routes = [
  {
    path: 'task',
    canActivate: [authenticatedGuard],
    canActivateChild: [authenticatedGuard],
    children: [
      { path: '', component: TasksPageComponent, title: 'All tasks' },
      { path: 'create', component: TaskCreatePageComponent, title: 'Create a new task' },
      {
        path: ':id',
        children: [
          { path: '', component: TaskDetailPageComponent, title: 'Task details.' },
          { path: 'update', component: TaskUpdatePageComponent, title: 'Update task.' }
        ]
      }
    ]
  },
  // ----- auth -----
  {
    path: 'login',
    component: LoginPageComponent,
    title: 'Login !',
    canActivate: [guestGuard]
  },
  {
    path: 'register',
    component: RegisterPageComponent,
    title: 'Register !',
    canActivate: [guestGuard]
  },
  // ----- Test line -----
  {
    path: '',
    pathMatch: 'full',
    component: AppComponent,
  }
];
