import { Observable } from 'rxjs';
import { Product } from '../entities/product.entity';

export interface ProductRepository {
  getAll(): Observable<Product[]>;
  getById(id: string): Observable<Product>;
  create(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Observable<Product>;
  update(id: string, product: Partial<Product>): Observable<Product>;
  delete(id: string): Observable<void>;
  getByCategory(categoryId: string): Observable<Product[]>;
}
