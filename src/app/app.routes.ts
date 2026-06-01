import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'banners',
    pathMatch: 'full',
  },
  {
    path: 'banners',
    loadComponent: () =>
      import('./features/banner-list/banner-list.component').then((m) => m.BannerListComponent),
  },
  {
    path: 'banners/new',
    loadComponent: () =>
      import('./features/banner-form/banner-form.component').then((m) => m.BannerFormComponent),
  },
  {
    path: 'banners/:id/edit',
    loadComponent: () =>
      import('./features/banner-form/banner-form.component').then((m) => m.BannerFormComponent),
  },
  {
    path: '**',
    redirectTo: 'banners',
  },
];
