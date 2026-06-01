import { inject, Injectable, signal } from '@angular/core';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, finalize, tap } from 'rxjs/operators';
import { BannerApiService } from './banner-api.service';
import { Banner, CreateBannerPayload, UpdateBannerPayload } from '../models/banner.model';

@Injectable({
  providedIn: 'root',
})
export class BannerStateService {
  readonly banners = signal<Banner[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  private readonly apiService = inject(BannerApiService);

  loadBanners(): void {
    this.loading.set(true);
    this.error.set(null);

    this.apiService
      .getAll()
      .pipe(
        tap((response) => this.banners.set(response.data)),
        catchError((err) => {
          this.error.set(err.message || 'Failed to load banners');
          return throwError(() => err);
        }),
        finalize(() => this.loading.set(false)),
      )
      .subscribe();
  }

  createBanner(payload: CreateBannerPayload): Observable<Banner> {
    this.loading.set(true);
    this.error.set(null);

    return this.apiService.create(payload).pipe(
      tap((banner) => {
        const current = this.banners();
        this.banners.set([...current, banner]);
      }),
      catchError((err) => {
        this.error.set(err.message || 'Failed to create banner');
        return throwError(() => err);
      }),
      finalize(() => this.loading.set(false)),
    );
  }

  updateBanner(id: string, payload: UpdateBannerPayload): Observable<Banner> {
    this.loading.set(true);
    this.error.set(null);

    return this.apiService.update(id, payload).pipe(
      tap((updated) => {
        const current = this.banners();
        this.banners.set(current.map((b) => (b.id === id ? updated : b)));
      }),
      catchError((err) => {
        this.error.set(err.message || 'Failed to update banner');
        return throwError(() => err);
      }),
      finalize(() => this.loading.set(false)),
    );
  }

  deleteBanner(id: string): Observable<void> {
    this.loading.set(true);
    this.error.set(null);

    return this.apiService.delete(id).pipe(
      tap(() => {
        const current = this.banners();
        this.banners.set(current.filter((b) => b.id !== id));
      }),
      catchError((err) => {
        this.error.set(err.message || 'Failed to delete banner');
        return throwError(() => err);
      }),
      finalize(() => this.loading.set(false)),
    );
  }

  getBannerById(id: string): Observable<Banner> {
    return this.apiService.getById(id);
  }

  clearError(): void {
    this.error.set(null);
  }
}
