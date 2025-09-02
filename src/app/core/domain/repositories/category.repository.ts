import { Observable } from 'rxjs';
import { Category } from '../entities/category.entity';

export interface CategoryRepository {
  getAll(): Observable<Category[]>;
  getById(id: string): Observable<Category>;
  create(category: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>): Observable<Category>;
  update(id: string, category: Partial<Category>): Observable<Category>;
  delete(id: string): Observable<void>;
  filter(filter: any): Observable<Category[]>;
}
