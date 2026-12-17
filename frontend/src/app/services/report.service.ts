import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiUrl } from '../api-url';

export type ReportTaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';
export type ReportTaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export type TaskCount = {
  status: ReportTaskStatus;
  count: number;
};

export type PriorityCount = {
  priority: ReportTaskPriority;
  count: number;
};

export type TaskSummary = {
  tasksByStatus: TaskCount[];
  tasksByPriority: PriorityCount[];
};

export type OverdueTask = {
  id: string;
  title: string;
  projectId: string;
  projectName: string;
  status: ReportTaskStatus;
  priority: ReportTaskPriority;
  dueDate: string;
};

export type OverdueTasksReport = {
  count: number;
  items: OverdueTask[];
};

export type ProjectSummary = {
  projectId: string;
  projectName: string;
  totalTasks: number;
  pendingTasks: number;
  tasksInProgress: number;
  completedTasks: number;
  overdueTasks: number;
};

type ReportResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

@Injectable({
  providedIn: 'root',
})
export class ReportService {
  private readonly apiUrl = `${apiUrl}/reports`;

  constructor(private http: HttpClient) {}

  getTaskSummary(): Observable<ReportResponse<TaskSummary>> {
    return this.http.get<ReportResponse<TaskSummary>>(`${this.apiUrl}/task-summary`);
  }

  getOverdueTasks(): Observable<ReportResponse<OverdueTasksReport>> {
    return this.http.get<ReportResponse<OverdueTasksReport>>(`${this.apiUrl}/overdue-tasks`);
  }

  getProjectSummary(): Observable<ReportResponse<{ projects: ProjectSummary[] }>> {
    return this.http.get<ReportResponse<{ projects: ProjectSummary[] }>>(
      `${this.apiUrl}/project-summary`,
    );
  }
}
