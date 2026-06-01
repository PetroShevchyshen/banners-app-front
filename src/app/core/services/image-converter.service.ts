import { Injectable } from '@angular/core';
import { Observable, from } from 'rxjs';

export interface ImageData {
  base64: string;
  mimeType: string;
  fileName: string;
  fileSize: number;
}

@Injectable({
  providedIn: 'root',
})
export class ImageConverterService {
  readonly allowedTypes: readonly string[] = ['image/jpeg', 'image/png', 'image/webp'];
  readonly maxSizeMb = 5;

  validateFile(file: File): string | null {
    if (!this.allowedTypes.includes(file.type)) {
      return 'Дозволені формати: JPG, PNG, WEBP';
    }

    const maxBytes = this.maxSizeMb * 1024 * 1024;
    if (file.size > maxBytes) {
      return `Максимальний розмір файлу: ${this.maxSizeMb} MB`;
    }

    return null;
  }
  convertToBase64(file: File): Observable<ImageData> {
    return from(this.processFile(file));
  }

  buildDataUrl(base64: string, mimeType: string): string {
    return `data:${mimeType};base64,${base64}`;
  }

  formatFileSize(bytes: number): string {
    if (bytes < 1024) {
      return `${bytes} B`;
    }

    const kilobytes = bytes / 1024;
    if (kilobytes < 1024) {
      return `${kilobytes.toFixed(1)} KB`;
    }

    const megabytes = kilobytes / 1024;
    return `${megabytes.toFixed(1)} MB`;
  }

  private async processFile(file: File): Promise<ImageData> {
    const dataUrl = await this.readFileAsDataUrl(file);

    return {
      base64: dataUrl,
      mimeType: file.type,
      fileName: file.name,
      fileSize: file.size,
    };
  }

  private readFileAsDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error('Failed to read file'));

      reader.readAsDataURL(file);
    });
  }
}
