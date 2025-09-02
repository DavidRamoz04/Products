import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Category } from '../../domain/entities/category.entity';
import { CategoryRepository } from '../../domain/repositories/category.repository';
import { CategoryApiDataSource } from '../data-sources/category-api.data-source';

@Injectable({
  providedIn: 'root'
})
export class CategoryRepositoryImpl implements CategoryRepository {
  constructor(private categoryApiDataSource: CategoryApiDataSource) {}

  getAll(): Observable<Category[]> {
    return this.categoryApiDataSource.getCategories();
  }

  getById(id: string): Observable<Category> {
    return this.categoryApiDataSource.getCategory(id);
  }

  create(category: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>): Observable<Category> {
    return this.categoryApiDataSource.createCategory(category);
  }

  update(id: string, category: Partial<Category>): Observable<Category> {
    return this.categoryApiDataSource.updateCategory(id, category);
  }

  delete(id: string): Observable<void> {
    return this.categoryApiDataSource.deleteCategory(id);
  }

  filter(filter: any): Observable<Category[]> {
    return this.categoryApiDataSource.filterCategories(filter);
  }
}
