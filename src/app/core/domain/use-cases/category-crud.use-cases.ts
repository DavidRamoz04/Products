import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Category } from '../entities/category.entity';
import { CategoryRepository } from '../repositories/category.repository';

@Injectable({
  providedIn: 'root'
})
export class GetCategoriesUseCase {
  constructor(@Inject('CategoryRepository') private categoryRepository: CategoryRepository) {}

  execute(): Observable<Category[]> {
    return this.categoryRepository.getAll();
  }
}

@Injectable({
  providedIn: 'root'
})
export class CreateCategoryUseCase {
  constructor(@Inject('CategoryRepository') private categoryRepository: CategoryRepository) {}

  execute(category: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>): Observable<Category> {
    return this.categoryRepository.create(category);
  }
}

@Injectable({
  providedIn: 'root'
})
export class UpdateCategoryUseCase {
  constructor(@Inject('CategoryRepository') private categoryRepository: CategoryRepository) {}

  execute(id: string, category: Partial<Category>): Observable<Category> {
    return this.categoryRepository.update(id, category);
  }
}

@Injectable({
  providedIn: 'root'
})
export class DeleteCategoryUseCase {
  constructor(@Inject('CategoryRepository') private categoryRepository: CategoryRepository) {}

  execute(id: string): Observable<void> {
    return this.categoryRepository.delete(id);
  }
}

@Injectable({
  providedIn: 'root'
})
export class GetCategoryUseCase {
  constructor(@Inject('CategoryRepository') private categoryRepository: CategoryRepository) {}

  execute(id: string): Observable<Category> {
    return this.categoryRepository.getById(id);
  }
}

@Injectable({
  providedIn: 'root'
})
export class FilterCategoriesUseCase {
  constructor(@Inject('CategoryRepository') private categoryRepository: CategoryRepository) {}

  execute(filter: any): Observable<Category[]> {
    return this.categoryRepository.filter(filter);
  }
}
