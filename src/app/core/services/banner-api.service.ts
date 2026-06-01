import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Banner,
  BannersDB,
  CreateBannerPayload,
  UpdateBannerPayload,
} from '../models/banner.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class BannerApiService {
  private readonly apiUrl = `${environment.apiUrl}/banners`;

  httpClient: HttpClient = inject(HttpClient);

  getAll(): Observable<BannersDB> {
    return this.httpClient.get<BannersDB>(this.apiUrl);
  }

  getById(id: string): Observable<Banner> {
    return this.httpClient.get<Banner>(`${this.apiUrl}/${id}`);
  }

  create(payload: CreateBannerPayload): Observable<Banner> {
    return this.httpClient.post<Banner>(this.apiUrl, payload);
  }

  update(id: string, payload: UpdateBannerPayload): Observable<Banner> {
    return this.httpClient.put<Banner>(`${this.apiUrl}/${id}`, payload);
  }

  delete(id: string): Observable<void> {
    return this.httpClient.delete<void>(`${this.apiUrl}/${id}`);
  }
}
