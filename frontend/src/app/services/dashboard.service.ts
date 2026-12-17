import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiUrl } from '../api-url';

export type DashboardSummary = {
  totalProjects: number;
  totalTasks: number;
  pendingTasks: number;
  tasksInProgress: number;
  completedTasks: number;
  overdueTasks: number;
};

type DashboardResponse = {
  success: boolean;
  message: string;
  data: DashboardSummary;
};

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  constructor(private http: HttpClient) {}

  getSummary(): Observable<DashboardResponse> {
    return this.http.get<DashboardResponse>(`${apiUrl}/dashboard`);
  }
}
