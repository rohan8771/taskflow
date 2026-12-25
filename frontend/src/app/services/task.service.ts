import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiUrl } from '../api-url';

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export type Task = {
  id: string;
  projectId: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
};

export type TaskFilters = {
  status?: TaskStatus;
  priority?: TaskPriority;
  projectId?: string;
  overdue?: boolean;
  createdFrom?: string;
  createdBefore?: string;
};

type TaskListResponse = {
  success: boolean;
  message: string;
  data: {
    tasks: Task[];
  };
};

type TaskResponse = {
  success: boolean;
  message: string;
  data: {
    task: Task;
  };
};

type TaskImageResponse = {
  success: boolean;
  message: string;
  data: {
    image: { id: string };
  };
};

type TaskImageListResponse = {
  success: boolean;
  message: string;
  data: {
    images: { id: string }[];
  };
};

type TaskInput = {
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
};

type CreateTaskInput = TaskInput & {
  projectId: string;
};

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  private readonly apiUrl = `${apiUrl}/tasks`;

  constructor(private http: HttpClient) {}

  getTasks(filters: TaskFilters): Observable<TaskListResponse> {
    let params = new HttpParams();

    if (filters.status) {
      params = params.set('status', filters.status);
    }
    if (filters.priority) {
      params = params.set('priority', filters.priority);
    }
    if (filters.projectId) {
      params = params.set('projectId', filters.projectId);
    }
    if (filters.overdue !== undefined) {
      params = params.set('overdue', filters.overdue);
    }
    if (filters.createdFrom) {
      params = params.set('createdFrom', filters.createdFrom);
    }
    if (filters.createdBefore) {
      params = params.set('createdBefore', filters.createdBefore);
    }

    return this.http.get<TaskListResponse>(this.apiUrl, { params });
  }

  getTask(id: string): Observable<TaskResponse> {
    return this.http.get<TaskResponse>(`${this.apiUrl}/${id}`);
  }

  uploadImage(id: string, image: Blob): Observable<TaskImageResponse> {
    const formData = new FormData();
    formData.append('image', image, 'photo');
    return this.http.post<TaskImageResponse>(`${this.apiUrl}/${id}/images`, formData, {
      timeout: 60_000,
    });
  }

  getImages(id: string): Observable<TaskImageListResponse> {
    return this.http.get<TaskImageListResponse>(`${this.apiUrl}/${id}/images`);
  }

  getImage(id: string, imageId: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${id}/images/${imageId}`, { responseType: 'blob' });
  }

  deleteImage(id: string, imageId: string): Observable<unknown> {
    return this.http.delete(`${this.apiUrl}/${id}/images/${imageId}`);
  }

  createTask(input: CreateTaskInput): Observable<TaskResponse> {
    return this.http.post<TaskResponse>(this.apiUrl, input);
  }

  updateTask(id: string, input: TaskInput): Observable<TaskResponse> {
    return this.http.put<TaskResponse>(`${this.apiUrl}/${id}`, input);
  }

  deleteTask(id: string): Observable<unknown> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
