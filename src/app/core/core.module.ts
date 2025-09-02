import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';

// Infrastructure
import { ProductRepositoryImpl } from './infrastructure/repositories/product.repository.impl';
import { CategoryRepositoryImpl } from './infrastructure/repositories/category.repository.impl';
import { AuthRepositoryImpl } from './infrastructure/repositories/auth.repository.impl';
import { ProductApiDataSource } from './infrastructure/data-sources/product-api.data-source';
import { CategoryApiDataSource } from './infrastructure/data-sources/category-api.data-source';
import { AuthApiDataSource } from './infrastructure/data-sources/auth-api.data-source';

// Use Cases
import { GetProductsUseCase } from './domain/use-cases/get-products.use-case';
import { CreateProductUseCase, UpdateProductUseCase, DeleteProductUseCase } from './domain/use-cases/product-crud.use-cases';
import { GetCategoriesUseCase, CreateCategoryUseCase, UpdateCategoryUseCase, DeleteCategoryUseCase } from './domain/use-cases/category-crud.use-cases';
import { LoginUseCase } from './domain/use-cases/login.use-case';

@NgModule({
  imports: [
    CommonModule,
    HttpClientModule
  ],
  providers: [
    // Data Sources
    ProductApiDataSource,
    CategoryApiDataSource,
    AuthApiDataSource,
    
    // Repository Implementations
    {
      provide: 'ProductRepository',
      useClass: ProductRepositoryImpl
    },
    {
      provide: 'CategoryRepository',
      useClass: CategoryRepositoryImpl
    },
    {
      provide: 'AuthRepository',
      useClass: AuthRepositoryImpl
    },
    
    // Use Cases
    GetProductsUseCase,
    CreateProductUseCase,
    UpdateProductUseCase,
    DeleteProductUseCase,
    GetCategoriesUseCase,
    CreateCategoryUseCase,
    UpdateCategoryUseCase,
    DeleteCategoryUseCase,
    LoginUseCase
  ]
})
export class CoreModule { }
