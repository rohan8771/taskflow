import { HttpErrorResponse } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { Project, ProjectService } from '../../services/project.service';
import { Task, TaskFilters, TaskPriority, TaskService, TaskStatus } from '../../services/task.service';

@Component({
  selector: 'app-tasks-page',
  imports: [DatePipe, ReactiveFormsModule, RouterLink],
  templateUrl: './tasks-page.html',
  styleUrl: './tasks-page.css',
})
export class TasksPage implements OnInit {
  tasks = signal<Task[]>([]);
  projects = signal<Project[]>([]);
  editingTask = signal<Task | null>(null);
  isLoading = signal(true);
  isSaving = signal(false);
  isFormOpen = signal(false);
  loadError = signal('');
  errorMessage = signal('');
  successMessage = signal('');

  filtersForm = new FormGroup({
    status: new FormControl<TaskStatus | ''>('', { nonNullable: true }),
    priority: new FormControl<TaskPriority | ''>('', { nonNullable: true }),
    projectId: new FormControl('', { nonNullable: true }),
    overdue: new FormControl<'' | 'true' | 'false'>('', { nonNullable: true }),
  });

  taskForm = new FormGroup({
    projectId: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    title: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(255)],
    }),
    description: new FormControl('', { nonNullable: true }),
    status: new FormControl<TaskStatus>('TODO', { nonNullable: true }),
    priority: new FormControl<TaskPriority>('MEDIUM', { nonNullable: true }),
    dueDate: new FormControl('', { nonNullable: true }),
  });

  constructor(
    private taskService: TaskService,
    private projectService: ProjectService,
    private authService: AuthService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.loadProjects();
    this.loadTasks();
  }

  loadProjects(): void {
    this.projectService.getProjects().subscribe({
      next: (response) => this.projects.set(response.data.projects),
      error: (error: unknown) => this.handleApiError(error, 'Could not load projects for the task form.'),
    });
  }

  loadTasks(): void {
    this.isLoading.set(true);
    this.loadError.set('');

    const filterValues = this.filtersForm.getRawValue();
    const filters: TaskFilters = {};

    if (filterValues.status !== '') {
      filters.status = filterValues.status;
    }
    if (filterValues.priority !== '') {
      filters.priority = filterValues.priority;
    }
    if (filterValues.projectId !== '') {
      filters.projectId = filterValues.projectId;
    }
    if (filterValues.overdue !== '') {
      filters.overdue = filterValues.overdue === 'true';
    }

    this.taskService.getTasks(filters).subscribe({
      next: (response) => {
        this.tasks.set(response.data.tasks);
        this.isLoading.set(false);
      },
      error: (error: unknown) => {
        this.isLoading.set(false);
        if (error instanceof HttpErrorResponse && error.status === 401) {
          this.handleApiError(error, 'Could not load tasks.');
          return;
        }

        this.loadError.set('Could not load tasks. Please try again.');
      },
    });
  }

  applyFilters(): void {
    this.loadTasks();
  }

  clearFilters(): void {
    this.filtersForm.reset({ status: '', priority: '', projectId: '', overdue: '' });
    this.loadTasks();
  }

  openCreateForm(): void {
    this.editingTask.set(null);
    this.taskForm.controls.projectId.enable();
    this.taskForm.reset({
      projectId: this.projects()[0]?.id ?? '',
      title: '',
      description: '',
      status: 'TODO',
      priority: 'MEDIUM',
      dueDate: '',
    });
    this.errorMessage.set('');
    this.successMessage.set('');
    this.isFormOpen.set(true);
  }

  openEditForm(task: Task): void {
    this.editingTask.set(task);
    this.taskForm.controls.projectId.disable();
    this.taskForm.setValue({
      projectId: task.projectId,
      title: task.title,
      description: task.description ?? '',
      status: task.status,
      priority: task.priority,
      dueDate: this.toLocalDate(task.dueDate),
    });
    this.errorMessage.set('');
    this.successMessage.set('');
    this.isFormOpen.set(true);
  }

  cancelForm(): void {
    this.isFormOpen.set(false);
    this.editingTask.set(null);
    this.taskForm.controls.projectId.enable();
    this.taskForm.reset({
      projectId: '',
      title: '',
      description: '',
      status: 'TODO',
      priority: 'MEDIUM',
      dueDate: '',
    });
  }

  saveTask(): void {
    this.errorMessage.set('');
    this.successMessage.set('');

    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    const editingTask = this.editingTask();
    const { projectId, title, description, status, priority, dueDate } = this.taskForm.getRawValue();
    const input = {
      title: title.trim(),
      description: description.trim() || null,
      status,
      priority,
      dueDate: dueDate ? this.toEndOfDayIso(dueDate) : null,
    };

    this.isSaving.set(true);
    const request = editingTask
      ? this.taskService.updateTask(editingTask.id, input)
      : this.taskService.createTask({ projectId, ...input });

    request.subscribe({
      next: () => {
        this.isSaving.set(false);
        this.isFormOpen.set(false);
        this.editingTask.set(null);
        this.successMessage.set(editingTask ? 'Task updated.' : 'Task created.');
        this.loadTasks();
      },
      error: (error: unknown) => {
        this.isSaving.set(false);
        this.handleApiError(error, 'Could not save the task. Please try again.');
      },
    });
  }

  deleteTask(task: Task): void {
    if (!window.confirm(`Delete "${task.title}"?`)) {
      return;
    }

    this.errorMessage.set('');
    this.successMessage.set('');

    this.taskService.deleteTask(task.id).subscribe({
      next: () => {
        this.tasks.update((tasks) => tasks.filter((item) => item.id !== task.id));
        this.successMessage.set('Task deleted.');
      },
      error: (error: unknown) => {
        this.handleApiError(error, 'Could not delete the task. Please try again.');
      },
    });
  }

  projectName(projectId: string): string {
    return this.projects().find((project) => project.id === projectId)?.name ?? 'Unknown project';
  }

  private toLocalDate(value: string | null): string {
    if (!value) {
      return '';
    }

    const date = new Date(value);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private toEndOfDayIso(value: string): string {
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day, 23, 59, 59, 999).toISOString();
  }

  private handleApiError(error: unknown, fallbackMessage: string): void {
    if (error instanceof HttpErrorResponse && error.status === 401) {
      this.authService.logout();
      this.router.navigateByUrl('/login');
      return;
    }

    this.errorMessage.set(fallbackMessage);
  }
}
