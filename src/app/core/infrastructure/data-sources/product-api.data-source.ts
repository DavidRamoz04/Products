import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, delay, catchError } from 'rxjs';
import { map } from 'rxjs/operators';
import { Product } from '../../domain/entities/product.entity';

@Injectable({
  providedIn: 'root'
})
export class ProductApiDataSource {
  private readonly apiUrl = 'http://10.72.5.90:5050/api/Product';
  
  // Mock data for demo
  private mockProducts: Product[] = [
    {
      id: '1',
      sku: 'SKU123',
      name: 'iPhone 15 Pro',
      description: 'El último smartphone de Apple con chip A17 Pro',
      price: 999,
      categoryId: '1',
      imageUrl: 'https://imageUrl.unsplash.com/photo-1592750475338-74b7b21085ab?w=400',
      stock: 25,
      isActive: true,
      createAt: new Date('2024-01-01'),
      updateAt: new Date('2024-01-01'),
      category: { id: '1', name: 'Electronics', parentCategoryId: '', isActive: true, createAt: '2024-01-01' }
    },
    {
      id: '2',
      sku: 'SKU456',
      name: 'Camiseta Premium',
      description: 'Camiseta de algodón 100% orgánico',
      price: 29.99,
      categoryId: '2',
      imageUrl: 'https://imageUrl.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400',
      stock: 50,
      isActive: true,
      createAt: new Date('2024-01-01'),
      updateAt: new Date('2024-01-01'),
      category: { id: '2', name: 'Clothing', parentCategoryId: '', isActive: true, createAt: '2024-01-01' }
    },
    {
      id: '3',
      sku: 'SKU789',
      name: 'MacBook Air M2',
      description: 'Laptop ultradelgada con chip M2 de Apple',
      price: 1199,
      categoryId: '1',
      imageUrl: 'https://imageUrl.unsplash.com/photo-1517336714731-489689fd1ca8?w=400',
      stock: 15,
      isActive: true,
      createAt: new Date('2024-01-01'),
      updateAt: new Date('2024-01-01'),
      category: { id: '1', name: 'Electronics', parentCategoryId: '', isActive: true, createAt: '2024-01-01' }
    }
  ];

  constructor(private http: HttpClient) {}

  getProducts(): Observable<Product[]> {
    return this.http.get<any[]>(this.apiUrl).pipe(
      map(apiProducts => apiProducts.map(apiProduct => this.transformApiProduct(apiProduct))),
      catchError(error => {
        console.error('Error fetching products from API:', error);
        // Fallback to mock data if API fails
        return of(this.mockProducts).pipe(delay(500));
      })
    );
  }

  private transformApiProduct(apiProduct: any): Product {
    return {
      id: apiProduct.id.toString(),
      sku: apiProduct.sku,
      name: apiProduct.name,
      description: apiProduct.description,
      price: apiProduct.price,
      categoryId: apiProduct.categoryId.toString(),
      isActive: apiProduct.isActive,
      createAt: new Date(apiProduct.createAt),
      updateAt: new Date(), // API doesn't provide updateAt
      category: {
        id: apiProduct.category.id.toString(),
        name: apiProduct.category.name,
        parentCategoryId: apiProduct.category.parentCategoryId?.toString() || '',
        isActive: apiProduct.category.isActive,
        createAt: apiProduct.category.createAt
      },
      imageUrl: apiProduct.imageUrl || '', // Handle null imageUrl
      stock: Math.floor(Math.random() * 50) + 1 // Generate random stock since API doesn't provide it
    };
  }

  getProduct(id: string): Observable<Product> {
    return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
      map(apiProduct => this.transformApiProduct(apiProduct)),
      catchError(error => {
        console.error('Error fetching product from API:', error);
        // Fallback to mock data if API fails
        const product = this.mockProducts.find(p => p.id === id);
        if (!product) throw new Error('Product not found');
        return of(product).pipe(delay(300));
      })
    );
  }

  createProduct(product: Omit<Product, 'id' | 'createAt' | 'updateAt'>): Observable<Product> {
    // Transform product data to match API expectations
    const apiProductData = {
      sku: product.sku,
      name: product.name,
      description: product.description,
      price: product.price,
      categoryId: parseInt(product.categoryId),
      isActive: product.isActive,
      imageUrl: product.imageUrl.length > 0 ? product.imageUrl : null
    };

    return this.http.post<any>(this.apiUrl, apiProductData).pipe(
      map(apiResponse => this.transformApiProduct(apiResponse)),
      catchError(error => {
        console.error('Error creating product via API:', error);
        // Fallback to mock implementation if API fails
        const newProduct: Product = {
          ...product,
          id: Date.now().toString(),
          createAt: new Date(),
          updateAt: new Date()
        };
        this.mockProducts.push(newProduct);
        return of(newProduct).pipe(delay(500));
      })
    );
  }

  updateProduct(id: string, product: Partial<Product>): Observable<Product> {
    return this.http.put<Product>(`${this.apiUrl}/${id}`, product).pipe(
      catchError(error => {
        console.error('Error updating product via API:', error);
        // Fallback to mock implementation if API fails
        const index = this.mockProducts.findIndex(p => p.id === id);
        if (index === -1) throw new Error('Product not found');
        
        this.mockProducts[index] = {
          ...this.mockProducts[index],
          ...product,
          updateAt: new Date()
        };
        return of(this.mockProducts[index]).pipe(delay(500));
      })
    );
  }

  deleteProduct(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      catchError(error => {
        console.error('Error deleting product via API:', error);
        // Fallback to mock implementation if API fails
        const index = this.mockProducts.findIndex(p => p.id === id);
        if (index === -1) throw new Error('Product not found');
        
        this.mockProducts.splice(index, 1);
        return of(void 0).pipe(delay(500));
      })
    );
  }

  getProductsByCategory(categoryId: string): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.apiUrl}/category/${categoryId}`).pipe(
      catchError(error => {
        console.error('Error fetching products by category from API:', error);
        // Fallback to mock implementation if API fails
        const products = this.mockProducts.filter(p => p.categoryId === categoryId);
        return of(products).pipe(delay(500));
      })
    );
  }
}
