import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable, combineLatest, map } from 'rxjs';
import { GetProductsUseCase } from '../../../domain/use-cases/get-products.use-case';
import { GetCategoriesUseCase } from '../../../domain/use-cases/category-crud.use-cases';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-admin-overview',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-overview.component.html',
  styleUrls: ['./admin-overview.component.scss']
})
export class AdminOverviewComponent implements OnInit {
  stats$!: Observable<any>;

  constructor(
    private getProductsUseCase: GetProductsUseCase,
    private getCategoriesUseCase: GetCategoriesUseCase
  ) {}

  ngOnInit(): void {
    this.stats$ = combineLatest([
      this.getProductsUseCase.execute(),
      this.getCategoriesUseCase.execute()
    ]).pipe(
      map(([products, categories]) => ({
        totalProducts: products.length,
        activeProducts: products.filter(p => p.isActive).length,
        totalCategories: categories.length,
        lowStockProducts: products.filter(p => p.stock <= 5).length
      }))
    );
  }
}
