import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Product } from '../../domain/entities/product.entity';
import { ProductRepository } from '../../domain/repositories/product.repository';
import { ProductApiDataSource } from '../data-sources/product-api.data-source';

@Injectable({
  providedIn: 'root'
})
export class ProductRepositoryImpl implements ProductRepository {
  constructor(private productApiDataSource: ProductApiDataSource) {}

  getAll(): Observable<Product[]> {
    return this.productApiDataSource.getProducts();
  }

  getById(id: string): Observable<Product> {
    return this.productApiDataSource.getProduct(id);
  }

  create(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Observable<Product> {
    return this.productApiDataSource.createProduct(product);
  }

  update(id: string, product: Partial<Product>): Observable<Product> {
    return this.productApiDataSource.updateProduct(id, product);
  }

  delete(id: string): Observable<void> {
    return this.productApiDataSource.deleteProduct(id);
  }

  getByCategory(categoryId: string): Observable<Product[]> {
    return this.productApiDataSource.getProductsByCategory(categoryId);
  }
}
