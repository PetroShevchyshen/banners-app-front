import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'banners',
    pathMatch: 'full',
  },
  {
    path: 'banners/:id/edit',
    loadComponent: () =>
      import('./features/banner-form/banner-form.component').then((m) => m.BannerFormComponent),
  },
];
