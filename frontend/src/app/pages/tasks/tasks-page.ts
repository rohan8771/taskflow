import { HttpErrorResponse } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { AlertController } from '@ionic/angular/alert-controller';
import { IonButton } from '@ionic/angular/ion-button';
import { IonContent } from '@ionic/angular/ion-content';
import { IonInput } from '@ionic/angular/ion-input';
import { IonSelect } from '@ionic/angular/ion-select';
import { IonSelectOption } from '@ionic/angular/ion-select-option';
import { IonTextarea } from '@ionic/angular/ion-textarea';
import { isRequestTimeout, readTimeoutMessage } from '../../api-timeout';
import { AuthService } from '../../services/auth.service';
import { Project, ProjectService } from '../../services/project.service';
import { Task, TaskFilters, TaskPriority, TaskService, TaskStatus } from '../../services/task.service';

@Component({
  selector: 'app-tasks-page',
  imports: [
    DatePipe,
    IonButton,
    IonContent,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonTextarea,
    ReactiveFormsModule,
    RouterLink,
  ],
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
  invalidFilters = signal(false);
  loadError = signal('');
  errorMessage = signal('');
  successMessage = signal('');
  private tasksRequest?: Subscription;

  filtersForm = new FormGroup({
    status: new FormControl<TaskStatus | ''>('', { nonNullable: true }),
    priority: new FormControl<TaskPriority | ''>('', { nonNullable: true }),
    projectId: new FormControl('', { nonNullable: true }),
    overdue: new FormControl<'' | 'true' | 'false'>('', { nonNullable: true }),
    createdFrom: new FormControl('', { nonNullable: true }),
    createdTo: new FormControl('', { nonNullable: true }),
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
    private route: ActivatedRoute,
    private destroyRef: DestroyRef,
    private alertController: AlertController,
  ) {}

  ngOnInit(): void {
    this.loadProjects();
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const status = params.get('status') ?? '';
      const priority = params.get('priority') ?? '';
      const overdue = params.get('overdue') ?? '';

      if (
        (status !== '' && status !== 'TODO' && status !== 'IN_PROGRESS' && status !== 'DONE') ||
        (priority !== '' && priority !== 'LOW' && priority !== 'MEDIUM' && priority !== 'HIGH') ||
        (overdue !== '' && overdue !== 'true' && overdue !== 'false')
      ) {
        this.tasksRequest?.unsubscribe();
        this.isLoading.set(false);
        this.invalidFilters.set(true);
        this.loadError.set('Invalid task filters. Clear the filters and try again.');
        return;
      }

      this.invalidFilters.set(false);
      this.filtersForm.setValue({
        status,
        priority,
        projectId: params.get('projectId') ?? '',
        overdue,
        createdFrom: params.get('createdFrom') ?? '',
        createdTo: params.get('createdTo') ?? '',
      });
      this.loadTasks();
    });
  }

  loadProjects(): void {
    this.projectService.getProjects().subscribe({
      next: (response) => this.projects.set(response.data.projects),
      error: (error: unknown) => this.handleApiError(
        error,
        'Could not load projects for the task form.',
        'Loading projects took too long. Refresh the page to try again.',
      ),
    });
  }

  loadTasks(): void {
    this.tasksRequest?.unsubscribe();
    this.isLoading.set(true);
    this.loadError.set('');

    const filterValues = this.filtersForm.getRawValue();
    const creationTimeFilters = this.creationTimeFilters(filterValues.createdFrom, filterValues.createdTo);
    if (!creationTimeFilters) {
      this.isLoading.set(false);
      this.invalidFilters.set(true);
      this.loadError.set('Invalid creation date range. Check the dates and try again.');
      return;
    }
    this.invalidFilters.set(false);
    const filters: TaskFilters = { ...creationTimeFilters };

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

    this.tasksRequest = this.taskService
      .getTasks(filters)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.tasks.set(response.data.tasks);
          this.isLoading.set(false);
        },
        error: (error: unknown) => {
          this.isLoading.set(false);
          if (error instanceof HttpErrorResponse && error.status === 401) {
            this.handleApiError(error, 'Could not load tasks.', readTimeoutMessage);
            return;
          }

          this.loadError.set(
            isRequestTimeout(error) ? readTimeoutMessage : 'Could not load tasks. Please try again.',
          );
        },
      });
  }

  applyFilters(): void {
    const filters = this.filtersForm.getRawValue();
    const params = this.route.snapshot.queryParamMap;
    if (
      filters.status === (params.get('status') ?? '') &&
      filters.priority === (params.get('priority') ?? '') &&
      filters.projectId === (params.get('projectId') ?? '') &&
      filters.overdue === (params.get('overdue') ?? '') &&
      filters.createdFrom === (params.get('createdFrom') ?? '') &&
      filters.createdTo === (params.get('createdTo') ?? '')
    ) {
      this.loadTasks();
      return;
    }

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        status: filters.status || null,
        priority: filters.priority || null,
        projectId: filters.projectId || null,
        overdue: filters.overdue || null,
        createdFrom: filters.createdFrom || null,
        createdTo: filters.createdTo || null,
      },
    });
  }

  clearFilters(): void {
    this.filtersForm.reset({
      status: '',
      priority: '',
      projectId: '',
      overdue: '',
      createdFrom: '',
      createdTo: '',
    });
    this.applyFilters();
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
        this.handleApiError(
          error,
          'Could not save the task. Please try again.',
          'The request timed out. The task may have been saved; refresh the task list and check before retrying.',
        );
      },
    });
  }

  async deleteTask(task: Task): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Delete task?',
      message: `Delete "${task.title}"?`,
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { text: 'Delete', role: 'destructive' },
      ],
    });
    await alert.present();

    const { role } = await alert.onDidDismiss();
    if (role !== 'destructive') {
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
        this.handleApiError(
          error,
          'Could not delete the task. Please try again.',
          'The request timed out. The task may have been deleted; refresh the task list and check before retrying.',
        );
      },
    });
  }

  projectName(projectId: string): string {
    return this.projects().find((project) => project.id === projectId)?.name ?? 'Unknown project';
  }

  private creationTimeFilters(
    from: string,
    to: string,
  ): Pick<TaskFilters, 'createdFrom' | 'createdBefore'> | null {
    const start = from ? this.startOfLocalDate(from) : null;
    const end = to ? this.startOfLocalDate(to) : null;
    if ((from && !start) || (to && !end) || (from && to && from > to)) {
      return null;
    }

    if (end) {
      end.setDate(end.getDate() + 1);
      end.setHours(0, 0, 0, 0);
    }
    if (
      (start && (start.getUTCFullYear() < 1 || start.getUTCFullYear() > 9999)) ||
      (end && (end.getUTCFullYear() < 1 || end.getUTCFullYear() > 9999))
    ) {
      return null;
    }

    return {
      ...(start ? { createdFrom: start.toISOString() } : {}),
      ...(end ? { createdBefore: end.toISOString() } : {}),
    };
  }

  private startOfLocalDate(value: string): Date | null {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return null;
    }
    const date = new Date(`${value}T00:00:00`);
    const [year, month, day] = value.split('-').map(Number);
    if (
      year < 1 ||
      date.getFullYear() !== year ||
      date.getMonth() + 1 !== month ||
      date.getDate() !== day
    ) {
      return null;
    }
    return date;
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

  private handleApiError(error: unknown, fallbackMessage: string, timeoutMessage: string): void {
    if (error instanceof HttpErrorResponse && error.status === 401) {
      this.authService.logout();
      this.router.navigateByUrl('/login');
      return;
    }

    this.errorMessage.set(isRequestTimeout(error) ? timeoutMessage : fallbackMessage);
  }
}
