import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () =>
      import('./login/login.component').then((m) => m.LoginComponent)
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./shell/shell.component').then((m) => m.ShellComponent),
    children: [
      {
        path: 'employees',
        loadComponent: () =>
          import('./employee-list/employee-list.component').then((m) => m.EmployeeListComponent)
      },
      {
        path: 'employees/add',
        loadComponent: () =>
          import('./employee-form/employee-form.component').then((m) => m.EmployeeFormComponent)
      },
      {
        path: 'employees/:id/edit',
        loadComponent: () =>
          import('./employee-form/employee-form.component').then((m) => m.EmployeeFormComponent)
      },
      {
        path: 'employees/:id',
        loadComponent: () =>
          import('./employee-detail/employee-detail.component').then((m) => m.EmployeeDetailComponent)
      }
    ]
  },
  { path: '**', redirectTo: 'login' }
];
