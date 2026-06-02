import { Component, ChangeDetectionStrategy, inject, effect } from '@angular/core';
import { Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { take } from 'rxjs/operators';

import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

import { BannerStateService } from '../../core/services/banner-state.service';
import { Banner } from '../../core/models/banner.model';
import { BannerCardComponent } from './banner-card/banner-card.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-banner-list',
  standalone: true,
  imports: [
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatDialogModule,
    BannerCardComponent,
  ],
  templateUrl: './banner-list.component.html',
  styleUrls: ['./banner-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BannerListComponent {
  private readonly bannerState = inject(BannerStateService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);
  private readonly dialog = inject(MatDialog);

  banners = this.bannerState.banners;
  loading = this.bannerState.loading;
  error = this.bannerState.error;

  constructor() {
    this.bannerState.loadBanners();

    effect(() => {
      const currentError = this.error();
      if (currentError) {
        this.snackBar.open(currentError, 'Закрити', { duration: 4000 });
      }
    });

    effect(() => {
      console.log('Component banners updated:', this.banners());
    });
  }

  navigateToCreate(): void {
    this.router.navigate(['/banners/new']);
  }

  onEdit(banner: Banner): void {
    this.router.navigate(['/banners', banner.id, 'edit']);
  }

  onDelete(banner: Banner): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Видалити банер',
        message: `Ви впевнені, що хочете видалити банер "${banner.title}"? Цю дію не можна скасувати.`,
        confirmLabel: 'Видалити',
        cancelLabel: 'Скасувати',
      },
    });

    dialogRef
      .afterClosed()
      .pipe(take(1))
      .subscribe((confirmed) => {
        if (!confirmed) return;

        this.bannerState
          .deleteBanner(banner.id)
          .pipe(take(1))
          .subscribe({
            next: () => {
              this.snackBar.open('Банер успішно видалено', 'OK', { duration: 3000 });
            },
            error: () => {
              this.snackBar.open('Помилка при видаленні банера', 'Закрити', { duration: 4000 });
            },
          });
      });
  }

  buildImageUrl(banner: Banner): string {
    return banner.imageBase64;
  }

  trackById(_: number, banner: Banner): string {
    return banner.id;
  }
}
