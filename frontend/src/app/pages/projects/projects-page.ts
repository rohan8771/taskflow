import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { Project, ProjectService } from '../../services/project.service';

@Component({
  selector: 'app-projects-page',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './projects-page.html',
  styleUrl: './projects-page.css',
})
export class ProjectsPage implements OnInit {
  projects = signal<Project[]>([]);
  editingProject = signal<Project | null>(null);
  isLoading = signal(true);
  isSaving = signal(false);
  isFormOpen = signal(false);
  loadError = signal('');
  errorMessage = signal('');
  successMessage = signal('');

  projectForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(150)],
    }),
    description: new FormControl('', { nonNullable: true }),
  });

  constructor(
    private projectService: ProjectService,
    private authService: AuthService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.loadProjects();
  }

  loadProjects(): void {
    this.isLoading.set(true);
    this.loadError.set('');

    this.projectService.getProjects().subscribe({
      next: (response) => {
        this.projects.set(response.data.projects);
        this.isLoading.set(false);
      },
      error: (error: unknown) => {
        this.isLoading.set(false);
        if (error instanceof HttpErrorResponse && error.status === 401) {
          this.handleApiError(error, 'Could not load projects. Please try again.');
          return;
        }

        this.loadError.set('Could not load projects. Please try again.');
      },
    });
  }

  openCreateForm(): void {
    this.editingProject.set(null);
    this.projectForm.reset({ name: '', description: '' });
    this.errorMessage.set('');
    this.successMessage.set('');
    this.isFormOpen.set(true);
  }

  openEditForm(project: Project): void {
    this.editingProject.set(project);
    this.projectForm.setValue({
      name: project.name,
      description: project.description ?? '',
    });
    this.errorMessage.set('');
    this.successMessage.set('');
    this.isFormOpen.set(true);
  }

  cancelForm(): void {
    this.isFormOpen.set(false);
    this.editingProject.set(null);
    this.projectForm.reset({ name: '', description: '' });
  }

  saveProject(): void {
    this.errorMessage.set('');
    this.successMessage.set('');

    if (this.projectForm.invalid) {
      this.projectForm.markAllAsTouched();
      return;
    }

    const project = this.editingProject();
    const { name, description } = this.projectForm.getRawValue();
    const input = {
      name: name.trim(),
      description: description.trim() || null,
    };

    this.isSaving.set(true);
    const request = project
      ? this.projectService.updateProject(project.id, input)
      : this.projectService.createProject(input);

    request.subscribe({
      next: () => {
        this.isSaving.set(false);
        this.isFormOpen.set(false);
        this.successMessage.set(project ? 'Project updated.' : 'Project created.');
        this.loadProjects();
      },
      error: (error: unknown) => {
        this.isSaving.set(false);
        this.handleApiError(error, 'Could not save the project. Please try again.');
      },
    });
  }

  deleteProject(project: Project): void {
    const confirmed = window.confirm(
      `Delete "${project.name}"? Its tasks will also be deleted.`,
    );

    if (!confirmed) {
      return;
    }

    this.errorMessage.set('');
    this.successMessage.set('');

    this.projectService.deleteProject(project.id).subscribe({
      next: () => {
        this.projects.update((projects) => projects.filter((item) => item.id !== project.id));
        this.successMessage.set('Project and its tasks were deleted.');
      },
      error: (error: unknown) => {
        this.handleApiError(error, 'Could not delete the project. Please try again.');
      },
    });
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
