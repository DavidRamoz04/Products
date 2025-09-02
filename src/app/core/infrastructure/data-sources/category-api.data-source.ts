import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, delay, catchError } from 'rxjs';
import { Category } from '../../domain/entities/category.entity';

@Injectable({
  providedIn: 'root'
})
export class CategoryApiDataSource {
  private readonly baseUrl = 'http://10.72.5.90:5050/api/Category';
  
  // Fallback mock data for demo when API is not available
  private mockCategories: Category[] = [
    {
      id: '1',
      name: 'Electrónicos',
      parentCategoryId: '',
      isActive: true,
      description: 'Dispositivos electrónicos y gadgets',
      imageUrl: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=300',
      createAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01')
    },
    {
      id: '2',
      name: 'Ropa',
      parentCategoryId: '',
      isActive: true,
      description: 'Vestimenta y accesorios',
      imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=300',
      createAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01')
    }
  ];

  constructor(private http: HttpClient) {}

  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(this.baseUrl).pipe(
      catchError(error => {
        console.error('Error fetching categories from API, using mock data:', error);
        return of(this.mockCategories).pipe(delay(500));
      })
    );
  }

  getCategory(id: string): Observable<Category> {
    return this.http.get<Category>(`${this.baseUrl}/${id}`).pipe(
      catchError(error => {
        console.error('Error fetching category from API, using mock data:', error);
        const category = this.mockCategories.find(c => c.id === id);
        if (!category) throw new Error('Category not found');
        return of(category).pipe(delay(300));
      })
    );
  }

  createCategory(category: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>): Observable<Category> {
    return this.http.post<Category>(this.baseUrl, category).pipe(
      catchError(error => {
        console.error('Error creating category via API, using mock implementation:', error);
        const newCategory: Category = {
          ...category,
          id: Date.now().toString(),
          createAt: new Date(),
          updatedAt: new Date()
        };
        this.mockCategories.push(newCategory);
        return of(newCategory).pipe(delay(500));
      })
    );
  }

  updateCategory(id: string, category: Partial<Category>): Observable<Category> {
    return this.http.put<Category>(`${this.baseUrl}/${id}`, category).pipe(
      catchError(error => {
        console.error('Error updating category via API, using mock implementation:', error);
        const index = this.mockCategories.findIndex(c => c.id === id);
        if (index === -1) throw new Error('Category not found');
        
        this.mockCategories[index] = {
          ...this.mockCategories[index],
          ...category,
          updatedAt: new Date()
        };
        return of(this.mockCategories[index]).pipe(delay(500));
      })
    );
  }

  deleteCategory(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(
      catchError(error => {
        console.error('Error deleting category via API, using mock implementation:', error);
        const index = this.mockCategories.findIndex(c => c.id === id);
        if (index === -1) throw new Error('Category not found');
        
        this.mockCategories.splice(index, 1);
        return of(void 0).pipe(delay(500));
      })
    );
  }

  filterCategories(filter: any): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.baseUrl}/filter`, { params: filter }).pipe(
      catchError(error => {
        console.error('Error filtering categories via API, using mock implementation:', error);
        // Simple mock filter implementation
        return of(this.mockCategories.filter(cat => 
          !filter.name || cat.name.toLowerCase().includes(filter.name.toLowerCase())
        )).pipe(delay(300));
      })
    );
  }
}
