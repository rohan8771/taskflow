import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map, Subscription, switchMap } from 'rxjs';
import { IonButton } from '@ionic/angular/ion-button';
import { IonContent } from '@ionic/angular/ion-content';
import { AuthService } from '../../services/auth.service';
import { Project, ProjectService } from '../../services/project.service';
import { Task, TaskService } from '../../services/task.service';

@Component({
  selector: 'app-task-details-page',
  imports: [DatePipe, IonButton, IonContent, RouterLink],
  templateUrl: './task-details-page.html',
  styleUrl: './task-details-page.css',
})
export class TaskDetailsPage implements OnInit {
  task = signal<Task | null>(null);
  project = signal<Project | null>(null);
  isLoading = signal(true);
  errorMessage = signal('');
  private request?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private taskService: TaskService,
    private projectService: ProjectService,
    private authService: AuthService,
    private destroyRef: DestroyRef,
  ) {}

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.loadTask());
  }

  loadTask(): void {
    this.request?.unsubscribe();
    this.task.set(null);
    this.project.set(null);
    this.errorMessage.set('');
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.isLoading.set(false);
      this.errorMessage.set('The task link is invalid.');
      return;
    }

    this.isLoading.set(true);
    this.request = this.taskService.getTask(id).pipe(
      switchMap((response) =>
        this.projectService.getProject(response.data.task.projectId).pipe(
          map((projectResponse) => ({
            task: response.data.task,
            project: projectResponse.data.project,
          })),
        ),
      ),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe({
      next: ({ task, project }) => {
        this.task.set(task);
        this.project.set(project);
        this.isLoading.set(false);
      },
      error: (error: unknown) => {
        this.isLoading.set(false);
        if (error instanceof HttpErrorResponse && error.status === 401) {
          this.authService.logout();
          this.router.navigateByUrl('/login');
          return;
        }

        this.errorMessage.set(
          error instanceof HttpErrorResponse && (error.status === 404 || error.status === 400)
            ? 'Task or project not found.'
            : 'Could not load task details. Please try again.',
        );
      },
    });
  }
}
