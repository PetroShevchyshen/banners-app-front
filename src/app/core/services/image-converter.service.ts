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
  // Використовуємо readonly масиви для кращої типізації
  readonly allowedTypes: readonly string[] = ['image/jpeg', 'image/png', 'image/webp'];
  readonly maxSizeMb = 5;

  /**
   * Валідація файлу перед конвертацією
   */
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

  /**
   * Конвертує файл у Base64 та повертає RxJS Observable для зручної інтеграції в стрім компонента
   */
  convertToBase64(file: File): Observable<ImageData> {
    // Перетворюємо Promise в Observable за допомогою 'from'
    return from(this.processFile(file));
  }

  /**
   * Генерує Data URL з Base64 рядка для відображення в img src
   */
  buildDataUrl(base64: string, mimeType: string): string {
    return `data:${mimeType};base64,${base64}`;
  }

  /**
   * Форматує розмір файлу для виведення користувачу
   */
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

  /**
   * Внутрішній асинхронний метод для зчитування файлу
   */
  private async processFile(file: File): Promise<ImageData> {
    const dataUrl = await this.readFileAsDataUrl(file);
    const base64Data = dataUrl.split(',')[1] ?? '';

    return {
      base64: base64Data,
      mimeType: file.type,
      fileName: file.name,
      fileSize: file.size,
    };
  }

  /**
   * Обгортка над FileReader у вигляді Promise
   */
  private readFileAsDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error('Failed to read file'));

      reader.readAsDataURL(file);
    });
  }
}
