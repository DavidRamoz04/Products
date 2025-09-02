import { Routes } from '@angular/router';
import { AdminGuard } from './shared/guards/admin.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./core/presentation/pages/home/home.component').then(m => m.HomeComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./core/presentation/pages/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'admin',
    canActivate: [AdminGuard],
    loadComponent: () => import('./core/presentation/pages/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent),
    children: [
      {
        path: '',
        loadComponent: () => import('./core/presentation/pages/admin-overview/admin-overview.component').then(m => m.AdminOverviewComponent)
      },
      {
        path: 'categories',
        loadComponent: () => import('./core/presentation/pages/category-management/category-management.component').then(m => m.CategoryManagementComponent)
      },
      {
        path: 'products',
        loadComponent: () => import('./core/presentation/pages/product-management/product-management.component').then(m => m.ProductManagementComponent)
      }
    ]
  },
  {
    path: '**',
    redirectTo: ''
  }
];
