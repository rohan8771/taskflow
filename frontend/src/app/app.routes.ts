import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', loadComponent: () => import('./pages/login/login-page').then((m) => m.LoginPage) },
  {
    path: 'forgot-password',
    loadComponent: () => import('./pages/forgot-password/forgot-password-page').then((m) => m.ForgotPasswordPage),
  },
  {
    path: 'reset-password',
    loadComponent: () => import('./pages/reset-password/reset-password-page').then((m) => m.ResetPasswordPage),
  },
  { path: 'register', loadComponent: () => import('./pages/register/register-page').then((m) => m.RegisterPage) },
  {
    path: 'dashboard',
    loadComponent: () => import('./pages/dashboard/dashboard-page').then((m) => m.DashboardPage),
    canActivate: [authGuard],
  },
  {
    path: 'change-password',
    loadComponent: () => import('./pages/change-password/change-password-page').then((m) => m.ChangePasswordPage),
    canActivate: [authGuard],
  },
  {
    path: 'projects',
    loadComponent: () => import('./pages/projects/projects-page').then((m) => m.ProjectsPage),
    canActivate: [authGuard],
  },
  {
    path: 'tasks',
    loadComponent: () => import('./pages/tasks/tasks-page').then((m) => m.TasksPage),
    canActivate: [authGuard],
  },
  {
    path: 'tasks/:id',
    loadComponent: () => import('./pages/task-details/task-details-page').then((m) => m.TaskDetailsPage),
    canActivate: [authGuard],
  },
  {
    path: 'reports',
    loadComponent: () => import('./pages/reports/reports-page').then((m) => m.ReportsPage),
    canActivate: [authGuard],
  },
  { path: '**', redirectTo: 'login' },
];
