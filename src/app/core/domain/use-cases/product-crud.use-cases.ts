import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Product } from '../entities/product.entity';
import { ProductRepository } from '../repositories/product.repository';

@Injectable({
  providedIn: 'root'
})
export class CreateProductUseCase {
  constructor(@Inject('ProductRepository') private productRepository: ProductRepository) {}

  execute(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Observable<Product> {
    return this.productRepository.create(product);
  }
}

@Injectable({
  providedIn: 'root'
})
export class UpdateProductUseCase {
  constructor(@Inject('ProductRepository') private productRepository: ProductRepository) {}

  execute(id: string, product: Partial<Product>): Observable<Product> {
    return this.productRepository.update(id, product);
  }
}

@Injectable({
  providedIn: 'root'
})
export class DeleteProductUseCase {
  constructor(@Inject('ProductRepository') private productRepository: ProductRepository) {}

  execute(id: string): Observable<void> {
    return this.productRepository.delete(id);
  }
}

@Injectable({
  providedIn: 'root'
})
export class GetProductsByCategoryUseCase {
  constructor(@Inject('ProductRepository') private productRepository: ProductRepository) {}

  execute(categoryId: string): Observable<Product[]> {
    return this.productRepository.getByCategory(categoryId);
  }
}
