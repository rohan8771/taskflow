import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { ChangePasswordPage } from './pages/change-password/change-password-page';
import { DashboardPage } from './pages/dashboard/dashboard-page';
import { ForgotPasswordPage } from './pages/forgot-password/forgot-password-page';
import { LoginPage } from './pages/login/login-page';
import { ProjectsPage } from './pages/projects/projects-page';
import { RegisterPage } from './pages/register/register-page';
import { ReportsPage } from './pages/reports/reports-page';
import { ResetPasswordPage } from './pages/reset-password/reset-password-page';
import { TaskDetailsPage } from './pages/task-details/task-details-page';
import { TasksPage } from './pages/tasks/tasks-page';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginPage },
  { path: 'forgot-password', component: ForgotPasswordPage },
  { path: 'reset-password', component: ResetPasswordPage },
  { path: 'register', component: RegisterPage },
  { path: 'dashboard', component: DashboardPage, canActivate: [authGuard] },
  { path: 'change-password', component: ChangePasswordPage, canActivate: [authGuard] },
  { path: 'projects', component: ProjectsPage, canActivate: [authGuard] },
  { path: 'tasks', component: TasksPage, canActivate: [authGuard] },
  { path: 'tasks/:id', component: TaskDetailsPage, canActivate: [authGuard] },
  { path: 'reports', component: ReportsPage, canActivate: [authGuard] },
  { path: '**', redirectTo: 'login' },
];
