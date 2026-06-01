import { Injectable } from '@angular/core';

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
  readonly allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

  readonly maxSizeMb = 5;

  validateFile(file: File): string | null {
    if (!this.allowedTypes.includes(file.type)) {
      return 'Дозволені формати: JPG, PNG, WEBP';
    }

    if (file.size > this.maxSizeMb * 1024 * 1024) {
      return `Максимальний розмір файлу: ${this.maxSizeMb} MB`;
    }

    return null;
  }

  async convertToBase64(file: File): Promise<ImageData> {
    const result = await this.readFileAsDataUrl(file);

    return {
      base64: result.split(',')[1] ?? '',
      mimeType: file.type,
      fileName: file.name,
      fileSize: file.size,
    };
  }

  buildDataUrl(base64: string, mimeType: string): string {
    return `data:${mimeType};base64,${base64}`;
  }

  formatFileSize(bytes: number): string {
    if (bytes < 1024) {
      return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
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
