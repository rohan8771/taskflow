import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiUrl } from '../api-url';

export type Project = {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
};

type ProjectListResponse = {
  success: boolean;
  message: string;
  data: {
    projects: Project[];
  };
};

type ProjectResponse = {
  success: boolean;
  message: string;
  data: {
    project: Project;
  };
};

type ProjectInput = {
  name: string;
  description: string | null;
};

@Injectable({
  providedIn: 'root',
})
export class ProjectService {
  private readonly apiUrl = `${apiUrl}/projects`;

  constructor(private http: HttpClient) {}

  getProjects(): Observable<ProjectListResponse> {
    return this.http.get<ProjectListResponse>(this.apiUrl);
  }

  getProject(id: string): Observable<ProjectResponse> {
    return this.http.get<ProjectResponse>(`${this.apiUrl}/${id}`);
  }

  createProject(input: ProjectInput): Observable<ProjectResponse> {
    return this.http.post<ProjectResponse>(this.apiUrl, input);
  }

  updateProject(id: string, input: ProjectInput): Observable<ProjectResponse> {
    return this.http.put<ProjectResponse>(`${this.apiUrl}/${id}`, input);
  }

  deleteProject(id: string): Observable<unknown> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
