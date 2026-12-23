import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IonButton } from '@ionic/angular/ion-button';
import { IonContent } from '@ionic/angular/ion-content';
import { isRequestTimeout, readTimeoutMessage } from '../../api-timeout';
import { AuthService } from '../../services/auth.service';
import {
  OverdueTask,
  OverdueTasksReport,
  PriorityCount,
  ProjectSummary,
  ReportService,
  ReportTaskPriority,
  ReportTaskStatus,
  TaskSummary,
} from '../../services/report.service';

@Component({
  selector: 'app-reports-page',
  imports: [DatePipe, IonButton, IonContent, RouterLink],
  templateUrl: './reports-page.html',
  styleUrl: './reports-page.css',
})
export class ReportsPage implements OnInit {
  taskSummary = signal<TaskSummary | null>(null);
  overdueReport = signal<OverdueTasksReport | null>(null);
  projectSummaries = signal<ProjectSummary[]>([]);

  isTaskSummaryLoading = signal(true);
  isOverdueLoading = signal(true);
  isProjectSummaryLoading = signal(true);

  taskSummaryError = signal('');
  overdueError = signal('');
  projectSummaryError = signal('');

  taskTotal = computed(
    () => this.taskSummary()?.tasksByStatus.reduce((total, item) => total + item.count, 0) ?? 0,
  );

  constructor(
    private reportService: ReportService,
    private authService: AuthService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.loadReports();
  }

  loadReports(): void {
    this.loadTaskSummary();
    this.loadOverdueTasks();
    this.loadProjectSummary();
  }

  loadTaskSummary(): void {
    this.isTaskSummaryLoading.set(true);
    this.taskSummaryError.set('');

    this.reportService.getTaskSummary().subscribe({
      next: (response) => {
        this.taskSummary.set(response.data);
        this.isTaskSummaryLoading.set(false);
      },
      error: (error: unknown) => {
        this.isTaskSummaryLoading.set(false);
        this.handleApiError(error, 'Could not load the task summary.', (message) =>
          this.taskSummaryError.set(message),
        );
      },
    });
  }

  loadOverdueTasks(): void {
    this.isOverdueLoading.set(true);
    this.overdueError.set('');

    this.reportService.getOverdueTasks().subscribe({
      next: (response) => {
        this.overdueReport.set(response.data);
        this.isOverdueLoading.set(false);
      },
      error: (error: unknown) => {
        this.isOverdueLoading.set(false);
        this.handleApiError(error, 'Could not load overdue tasks.', (message) =>
          this.overdueError.set(message),
        );
      },
    });
  }

  loadProjectSummary(): void {
    this.isProjectSummaryLoading.set(true);
    this.projectSummaryError.set('');

    this.reportService.getProjectSummary().subscribe({
      next: (response) => {
        this.projectSummaries.set(response.data.projects);
        this.isProjectSummaryLoading.set(false);
      },
      error: (error: unknown) => {
        this.isProjectSummaryLoading.set(false);
        this.handleApiError(error, 'Could not load project summaries.', (message) =>
          this.projectSummaryError.set(message),
        );
      },
    });
  }

  statusLabel(status: ReportTaskStatus): string {
    switch (status) {
      case 'TODO':
        return 'To do';
      case 'IN_PROGRESS':
        return 'In progress';
      case 'DONE':
        return 'Done';
    }
  }

  priorityLabel(priority: ReportTaskPriority): string {
    return priority.charAt(0) + priority.slice(1).toLowerCase();
  }

  private handleApiError(
    error: unknown,
    fallbackMessage: string,
    setError: (message: string) => void,
  ): void {
    if (error instanceof HttpErrorResponse && error.status === 401) {
      this.authService.logout();
      this.router.navigateByUrl('/login');
      return;
    }

    setError(isRequestTimeout(error) ? readTimeoutMessage : fallbackMessage);
  }
}
