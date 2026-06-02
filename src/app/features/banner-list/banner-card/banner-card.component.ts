import { Component, ChangeDetectionStrategy, input, output, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Banner } from '../../../core/models/banner.model';

@Component({
  selector: 'app-banner-card',
  standalone: true,
  imports: [MatButtonModule, MatIconModule, MatTooltipModule],
  templateUrl: './banner-card.component.html',
  styleUrls: ['./banner-card.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BannerCardComponent {
  banner = input.required<Banner>();
  imageUrl = input.required<string>();

  edit = output<Banner>();
  delete = output<Banner>();

  imageError = signal<boolean>(false);

  onEdit(): void {
    this.edit.emit(this.banner());
  }

  onDelete(): void {
    this.delete.emit(this.banner());
  }

  onImageError(): void {
    this.imageError.set(true);
  }

  get imageMainType(): string {
    const base64 = this.banner()?.imageBase64;
    if (!base64) return '';

    const match = base64.match(/data:image\/([^;]+);base64/);
    return match?.[1]?.toUpperCase() ?? '';
  }

  formatDate(dateString: string): string {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('uk-UA', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }
}
