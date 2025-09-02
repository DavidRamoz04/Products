import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable, combineLatest, map, startWith, catchError, of, BehaviorSubject } from 'rxjs';
import { Product } from '../../../domain/entities/product.entity';
import { Category } from '../../../domain/entities/category.entity';
import { GetProductsUseCase } from '../../../domain/use-cases/get-products.use-case';
import { GetCategoriesUseCase } from '../../../domain/use-cases/category-crud.use-cases';
import { ProductDetailComponent } from '../product-detail/product-detail.component';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, ProductDetailComponent],
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.scss']
})
export class ProductListComponent implements OnInit {
  products$!: Observable<Product[]>;
  categories$!: Observable<Category[]>;
  productsWithCategories$!: Observable<any[]>;
  selectedCategory = '';
  isLoading$ = new BehaviorSubject<boolean>(true);
  error$ = new BehaviorSubject<string | null>(null);
  selectedProduct: any = null;
  isProductDetailVisible = false;

  constructor(
    private getProductsUseCase: GetProductsUseCase,
    private getCategoriesUseCase: GetCategoriesUseCase
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.isLoading$.next(true);
    this.error$.next(null);

    this.products$ = this.getProductsUseCase.execute().pipe(
      catchError(error => {
        console.error('Error loading products:', error);
        this.error$.next('Error al cargar productos. Mostrando datos de ejemplo.');
        return of([]);
      })
    );

    this.categories$ = this.getCategoriesUseCase.execute().pipe(
      catchError(error => {
        console.error('Error loading categories:', error);
        this.error$.next('Error al cargar categorías.');
        return of([]);
      })
    );
    
    this.productsWithCategories$ = combineLatest([
      this.products$,
      this.categories$
    ]).pipe(
      map(([products, categories]) => {
        this.isLoading$.next(false);
        const activeProducts = products.filter(p => p.isActive);
        return activeProducts.map(product => ({
          ...product,
          categoryName: categories.find(c => c.id === product.categoryId)?.name || 'Sin categoría'
        })).filter(product => 
          !this.selectedCategory || product.categoryId === this.selectedCategory
        );
      }),
      catchError(error => {
        console.error('Error processing data:', error);
        this.isLoading$.next(false);
        this.error$.next('Error al procesar los datos.');
        return of([]);
      })
    );
  }

  filterByCategory(categoryId: string): void {
    this.selectedCategory = categoryId;
    this.loadData();
  }

  clearFilter(): void {
    this.selectedCategory = '';
    this.loadData();
  }

  showProductDetail(product: any): void {
    this.selectedProduct = product;
    this.isProductDetailVisible = true;
  }

  closeProductDetail(): void {
    this.isProductDetailVisible = false;
    this.selectedProduct = null;
  }

  onAddToCart(product: Product): void {
    // TODO: Implement add to cart functionality
    console.log('Adding to cart:', product);
    alert(`${product.name} agregado al carrito`);
  }
}
