import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Camera, CameraErrorCode } from '@capacitor/camera';
import { firstValueFrom, forkJoin, map, of, Subscription, switchMap } from 'rxjs';
import { IonButton } from '@ionic/angular/ion-button';
import { IonContent } from '@ionic/angular/ion-content';
import { IonModal } from '@ionic/angular/ion-modal';
import { AlertController } from '@ionic/angular/alert-controller';
import { isRequestTimeout, readTimeoutMessage } from '../../api-timeout';
import { AuthService } from '../../services/auth.service';
import { Project, ProjectService } from '../../services/project.service';
import { Task, TaskService } from '../../services/task.service';

@Component({
  selector: 'app-task-details-page',
  imports: [DatePipe, IonButton, IonContent, IonModal, RouterLink],
  templateUrl: './task-details-page.html',
  styleUrl: './task-details-page.css',
})
export class TaskDetailsPage implements OnInit {
  task = signal<Task | null>(null);
  project = signal<Project | null>(null);
  isLoading = signal(true);
  errorMessage = signal('');
  photoPreview = signal<string | null>(null);
  cameraMessage = signal('');
  isTakingPhoto = signal(false);
  isUploadingPhoto = signal(false);
  photoSaved = signal(false);
  images = signal<{ id: string; url: string }[]>([]);
  selectedImage = signal<{ id: string; url: string } | null>(null);
  imagesLoading = signal(false);
  imagesError = signal('');
  isDeletingPhoto = signal(false);
  deletePhotoError = signal('');
  private request?: Subscription;
  private imagesRequest?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private taskService: TaskService,
    private projectService: ProjectService,
    private authService: AuthService,
    private alertController: AlertController,
    private destroyRef: DestroyRef,
  ) {}

  ngOnInit(): void {
    this.destroyRef.onDestroy(() => {
      this.clearPhotoPreview();
      this.clearImages();
    });
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.loadTask());
  }

  loadTask(): void {
    this.request?.unsubscribe();
    this.imagesRequest?.unsubscribe();
    this.clearImages();
    this.imagesLoading.set(false);
    this.imagesError.set('');
    this.clearPhotoPreview();
    this.cameraMessage.set('');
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
        this.loadImages();
      },
      error: (error: unknown) => {
        this.isLoading.set(false);
        if (error instanceof HttpErrorResponse && error.status === 401) {
          this.authService.logout();
          this.router.navigateByUrl('/login');
          return;
        }

        this.errorMessage.set(
          isRequestTimeout(error)
            ? readTimeoutMessage
            : error instanceof HttpErrorResponse && (error.status === 404 || error.status === 400)
            ? 'Task or project not found.'
            : 'Could not load task details. Please try again.',
        );
      },
    });
  }

  loadImages(): void {
    const taskId = this.task()?.id;
    if (!taskId) {
      return;
    }

    this.imagesRequest?.unsubscribe();
    this.imagesLoading.set(true);
    this.imagesError.set('');
    this.imagesRequest = this.taskService.getImages(taskId).pipe(
      switchMap(({ data }) =>
        data.images.length
          ? forkJoin(data.images.map((image) =>
              this.taskService.getImage(taskId, image.id).pipe(map((blob) => ({ id: image.id, blob }))),
            ))
          : of([]),
      ),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe({
      next: (images) => {
        this.clearImages();
        this.images.set(images.map(({ id, blob }) => ({ id, url: URL.createObjectURL(blob) })));
        this.imagesLoading.set(false);
      },
      error: (error: unknown) => {
        this.imagesLoading.set(false);
        if (error instanceof HttpErrorResponse && error.status === 401) {
          this.authService.logout();
          this.router.navigateByUrl('/login');
          return;
        }
        console.error('Could not load photos:', error);
        this.imagesError.set(
          isRequestTimeout(error) ? readTimeoutMessage : 'Could not load photos. Please try again.',
        );
      },
    });
  }

  async takePhoto(): Promise<void> {
    const taskId = this.task()?.id;
    if (!taskId || this.isTakingPhoto() || this.isUploadingPhoto()) {
      return;
    }

    this.isTakingPhoto.set(true);
    this.cameraMessage.set('');
    try {
      const photo = await Camera.takePhoto({ quality: 90 });
      if (!photo.webPath) {
        throw new Error('The camera did not return a photo preview.');
      }
      if (this.destroyRef.destroyed || this.task()?.id !== taskId) {
        if (photo.webPath.startsWith('blob:')) {
          URL.revokeObjectURL(photo.webPath);
        }
        return;
      }
      this.clearPhotoPreview();
      this.photoPreview.set(photo.webPath);
      await this.uploadPhoto();
    } catch (error: unknown) {
      if (this.destroyRef.destroyed || this.task()?.id !== taskId) {
        return;
      }
      if (
        (error instanceof Error && error.message === 'User cancelled photos app') ||
        (typeof error === 'object' && error !== null && 'code' in error &&
          error.code === CameraErrorCode.TakePhotoCancelled)
      ) {
        this.cameraMessage.set('Photo capture cancelled.');
      } else {
        console.error('Could not take photo:', error);
        this.cameraMessage.set('Could not take a photo. Check camera access and try again.');
      }
    } finally {
      if (!this.destroyRef.destroyed) {
        this.isTakingPhoto.set(false);
      }
    }
  }

  async uploadPhoto(): Promise<void> {
    const taskId = this.task()?.id;
    const preview = this.photoPreview();
    if (!taskId || !preview || this.isUploadingPhoto() || this.photoSaved()) {
      return;
    }

    this.isUploadingPhoto.set(true);
    this.cameraMessage.set('');
    try {
      const response = await fetch(preview);
      if (!response.ok) {
        throw new Error('Could not read the captured photo.');
      }
      const image = await response.blob();
      if (this.destroyRef.destroyed || this.task()?.id !== taskId || this.photoPreview() !== preview) {
        return;
      }
      await firstValueFrom(
        this.taskService.uploadImage(taskId, image).pipe(takeUntilDestroyed(this.destroyRef)),
      );
      if (this.destroyRef.destroyed || this.task()?.id !== taskId || this.photoPreview() !== preview) {
        return;
      }
      this.photoSaved.set(true);
      this.cameraMessage.set('Photo saved to this task.');
      this.loadImages();
    } catch (error: unknown) {
      if (this.destroyRef.destroyed || this.task()?.id !== taskId || this.photoPreview() !== preview) {
        return;
      }
      if (error instanceof HttpErrorResponse && error.status === 401) {
        this.authService.logout();
        this.router.navigateByUrl('/login');
        return;
      }
      console.error('Could not upload photo:', error);
      if (isRequestTimeout(error)) {
        this.cameraMessage.set('The upload timed out. The photo may already have been saved; check before retrying.');
      } else if (error instanceof HttpErrorResponse && error.status === 413) {
        this.cameraMessage.set('Photo is too large. The maximum size is 10 MiB.');
      } else if (error instanceof HttpErrorResponse && error.status === 400 &&
        typeof error.error?.message === 'string') {
        this.cameraMessage.set(error.error.message);
      } else {
        this.cameraMessage.set('Could not confirm the upload. The photo may already have been saved; check before retrying.');
      }
    } finally {
      if (!this.destroyRef.destroyed) {
        this.isUploadingPhoto.set(false);
      }
    }
  }

  async deletePhoto(): Promise<void> {
    const taskId = this.task()?.id;
    const image = this.selectedImage();
    if (!taskId || !image || this.isDeletingPhoto()) {
      return;
    }

    this.isDeletingPhoto.set(true);
    this.deletePhotoError.set('');
    try {
      const alert = await this.alertController.create({
        header: 'Delete photo?',
        message: 'Delete this photo from the task?',
        buttons: [
          { text: 'Cancel', role: 'cancel' },
          { text: 'Delete', role: 'destructive' },
        ],
      });
      await alert.present();
      const { role } = await alert.onDidDismiss();
      if (role !== 'destructive' || this.destroyRef.destroyed ||
        this.task()?.id !== taskId || this.selectedImage()?.id !== image.id) {
        return;
      }

      await firstValueFrom(
        this.taskService.deleteImage(taskId, image.id).pipe(takeUntilDestroyed(this.destroyRef)),
      );
      if (this.destroyRef.destroyed || this.task()?.id !== taskId) {
        return;
      }
      this.imagesRequest?.unsubscribe();
      this.selectedImage.set(null);
      this.images.update((images) => {
        for (const item of images) {
          if (item.id === image.id) {
            URL.revokeObjectURL(item.url);
          }
        }
        return images.filter((item) => item.id !== image.id);
      });
      this.loadImages();
    } catch (error: unknown) {
      if (this.destroyRef.destroyed || this.task()?.id !== taskId) {
        return;
      }
      if (error instanceof HttpErrorResponse && error.status === 401) {
        this.authService.logout();
        this.router.navigateByUrl('/login');
        return;
      }
      console.error('Could not delete photo:', error);
      const message = 'Could not confirm deletion. Refresh photos and check before retrying.';
      if (this.selectedImage()?.id === image.id) {
        this.deletePhotoError.set(message);
      } else {
        this.imagesError.set(message);
      }
    } finally {
      if (!this.destroyRef.destroyed) {
        this.isDeletingPhoto.set(false);
      }
    }
  }

  private clearPhotoPreview(): void {
    const preview = this.photoPreview();
    if (preview?.startsWith('blob:')) {
      URL.revokeObjectURL(preview);
    }
    this.photoPreview.set(null);
    this.photoSaved.set(false);
  }

  private clearImages(): void {
    this.selectedImage.set(null);
    for (const image of this.images()) {
      URL.revokeObjectURL(image.url);
    }
    this.images.set([]);
  }
}
