import {
  Component,
  OnInit,
  ChangeDetectionStrategy,
  inject,
  signal,
  computed,
} from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { BannerStateService } from '../../core/services/banner-state.service';
import { ImageConverterService, ImageData } from '../../core/services/image-converter.service';

@Component({
  selector: 'app-banner-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatProgressBarModule,
  ],
  templateUrl: './banner-form.component.html',
  styleUrls: ['./banner-form.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BannerFormComponent implements OnInit {
  // Сервіси через сучасну функцію inject()
  private readonly fb = inject(FormBuilder);
  private readonly bannerState = inject(BannerStateService);
  private readonly imageConverter = inject(ImageConverterService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  // Стан компонента переведено на Signals
  form!: FormGroup;
  editId: string | null = null;
  isEditMode = false;

  selectedImage = signal<ImageData | null>(null);
  imagePreviewUrl = signal<string | null>(null);
  imageError = signal<string | null>(null);
  isDragging = signal<boolean>(false);
  isSaving = signal<boolean>(false);

  loading$ = this.bannerState.loading;

  // Обчислювальний сигнал для геттера (автоматично оновлює шаблон)
  nameControl = computed(() => this.form?.get('name'));

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    });

    this.editId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.editId;

    if (this.isEditMode && this.editId) {
      this.loadBannerForEdit(this.editId);
    }
  }

  private loadBannerForEdit(id: string): void {
    this.bannerState
      .getBannerById(id)
      .pipe(takeUntilDestroyed()) // Автоматично відписується при знищенні компонента
      .subscribe({
        next: (banner) => {
          this.form.patchValue({ name: banner.name });
          this.imagePreviewUrl.set(
            this.imageConverter.buildDataUrl(banner.imageBase64, banner.imageMimeType),
          );
          this.selectedImage.set({
            base64: banner.imageBase64,
            mimeType: banner.imageMimeType,
            fileName: 'existing-image',
            fileSize: 0,
          });
        },
        error: () => {
          this.snackBar.open('Не вдалося завантажити банер', 'Закрити', {
            duration: 4000,
          });
          this.router.navigate(['/banners']);
        },
      });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.processFile(input.files[0]);
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(true);
  }

  onDragLeave(): void {
    this.isDragging.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
    const file = event.dataTransfer?.files[0];
    if (file) {
      this.processFile(file);
    }
  }

  private processFile(file: File): void {
    this.imageError.set(null);

    const validationError = this.imageConverter.validateFile(file);
    if (validationError) {
      this.imageError.set(validationError);
      return;
    }

    this.imageConverter
      .convertToBase64(file)
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (imageData) => {
          this.selectedImage.set(imageData);
          this.imagePreviewUrl.set(
            this.imageConverter.buildDataUrl(imageData.base64, imageData.mimeType),
          );
        },
        error: () => {
          this.imageError.set('Помилка конвертації файлу');
        },
      });
  }

  clearImage(): void {
    this.selectedImage.set(null);
    this.imagePreviewUrl.set(null);
    this.imageError.set(null);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const currentImage = this.selectedImage();
    if (!currentImage) {
      this.imageError.set('Будь ласка, завантажте зображення');
      return;
    }

    this.isSaving.set(true);
    const payload = {
      name: this.form.value.name,
      imageBase64: currentImage.base64,
      imageMimeType: currentImage.mimeType,
    };

    const operation$ =
      this.isEditMode && this.editId
        ? this.bannerState.updateBanner(this.editId, payload)
        : this.bannerState.createBanner(payload);

    operation$.pipe(takeUntilDestroyed()).subscribe({
      next: () => {
        const msg = this.isEditMode ? 'Банер оновлено' : 'Банер створено';
        this.snackBar.open(msg, 'OK', { duration: 3000 });
        this.router.navigate(['/banners']);
      },
      error: () => {
        this.isSaving.set(false);
        this.snackBar.open('Помилка збереження', 'Закрити', { duration: 4000 });
      },
    });
  }

  goBack(): void {
    this.router.navigate(['/banners']);
  }

  formatFileSize(bytes: number): string {
    return this.imageConverter.formatFileSize(bytes);
  }
}
