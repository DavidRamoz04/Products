import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { Observable, combineLatest, map, catchError, of, BehaviorSubject } from 'rxjs';
import { Product } from '../../../domain/entities/product.entity';
import { Category } from '../../../domain/entities/category.entity';
import { GetProductsUseCase } from '../../../domain/use-cases/get-products.use-case';
import { CreateProductUseCase, UpdateProductUseCase, DeleteProductUseCase } from '../../../domain/use-cases/product-crud.use-cases';
import { GetCategoriesUseCase } from '../../../domain/use-cases/category-crud.use-cases';
import { ProductDetailComponent } from '../../components/product-detail/product-detail.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-product-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, ProductDetailComponent],
  templateUrl: './product-management.component.html',
  styleUrls: ['./product-management.component.scss']
})
export class ProductManagementComponent implements OnInit {
  products$!: Observable<Product[]>;
  categories$!: Observable<Category[]>;
  productsWithCategories$!: Observable<any[]>;
  productForm: FormGroup;
  isEditing = false;
  editingId: string | null = null;
  isLoading = false;
  error$ = new BehaviorSubject<string | null>(null);
  selectedProduct: any = null;
  isProductDetailVisible = false;
  searchTerm = '';
  selectedCategoryFilter = '';

  constructor(
    private fb: FormBuilder,
    private getProductsUseCase: GetProductsUseCase,
    private getCategoriesUseCase: GetCategoriesUseCase,
    private createProductUseCase: CreateProductUseCase,
    private updateProductUseCase: UpdateProductUseCase,
    private deleteProductUseCase: DeleteProductUseCase
  ) {
    this.productForm = this.fb.group({
      sku: ['', [Validators.required, Validators.minLength(3)]],
      name: ['', [Validators.required, Validators.minLength(2)]],
      description: ['', [Validators.required]],
      price: [0, [Validators.required, Validators.min(0)]],
      categoryId: ['', [Validators.required]],
      imageUrl: [''],
      stock: [0, [Validators.required, Validators.min(0)]],
      isActive: [true]
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.error$.next(null);
    
    this.products$ = this.getProductsUseCase.execute().pipe(
      catchError(error => {
        console.error('Error loading products:', error);
        this.error$.next('Error al cargar productos');
        return of([]);
      })
    );
    
    this.categories$ = this.getCategoriesUseCase.execute().pipe(
      catchError(error => {
        console.error('Error loading categories:', error);
        this.error$.next('Error al cargar categorías');
        return of([]);
      })
    );
    
    this.productsWithCategories$ = combineLatest([
      this.products$,
      this.categories$
    ]).pipe(
      map(([products, categories]) => {
        const productsWithCat = products.map(product => ({
          ...product,
          categoryName: categories.find(c => c.id === product.categoryId)?.name || 'Sin categoría'
        }));
        
        // Apply filters
        return productsWithCat.filter(product => {
          const matchesSearch = !this.searchTerm || 
            product.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
            product.description.toLowerCase().includes(this.searchTerm.toLowerCase());
          
          const matchesCategory = !this.selectedCategoryFilter || 
            product.categoryId === this.selectedCategoryFilter;
          
          return matchesSearch && matchesCategory;
        });
      }),
      catchError(error => {
        console.error('Error processing data:', error);
        this.error$.next('Error al procesar los datos');
        return of([]);
      })
    );
  }

  get imagesUrl(): FormArray {
    return this.productForm.get('imagesUrl') as FormArray;
  }

  addImageUrl(): void {
    this.imagesUrl.push(this.fb.control(''));
  }

  removeImageUrl(index: number): void {
    if (this.imagesUrl.length > 1) {
      this.imagesUrl.removeAt(index);
    }
  }

  onSubmit(): void {
    if (this.productForm.valid) {
      this.isLoading = true;
      const formValue = this.productForm.value;
      
      // Filter out empty image URLs
      // formValue.imagesUrl = formValue.imagesUrl.filter((url: string) => url.trim() !== '');
      
      if (this.isEditing && this.editingId) {
        this.updateProductUseCase.execute(this.editingId, formValue).subscribe({
          next: () => {
            Swal.fire({
              title: '¡Éxito!',
              text: 'Producto actualizado correctamente',
              icon: 'success',
              timer: 2000,
              showConfirmButton: false
            });
            this.resetForm();
            this.loadData();
          },
          error: (error) => {
            console.error('Error updating product:', error);
            Swal.fire({
              title: 'Error',
              text: 'No se pudo actualizar el producto',
              icon: 'error'
            });
            this.isLoading = false;
          }
        });
      } else {
        this.createProductUseCase.execute(formValue).subscribe({
          next: () => {
            Swal.fire({
              title: '¡Éxito!',
              text: 'Producto creado correctamente',
              icon: 'success',
              timer: 2000,
              showConfirmButton: false
            });
            this.resetForm();
            this.loadData();
          },
          error: (error) => {
            console.error('Error creating product:', error);
            Swal.fire({
              title: 'Error',
              text: 'No se pudo crear el producto',
              icon: 'error'
            });
            this.isLoading = false;
          }
        });
      }
    }
  }

  editProduct(product: Product): void {
    this.isEditing = true;
    this.editingId = product.id;
    
    // Clear existing images array
    while (this.imagesUrl.length !== 0) {
      this.imagesUrl.removeAt(0);
    }
    
    // Add product image to form array
    if (product.imageUrl) {
      this.imagesUrl.push(this.fb.control(product.imageUrl));
    }
    
    this.productForm.patchValue({
      sku: product.sku,
      name: product.name,
      description: product.description,
      price: product.price,
      categoryId: product.categoryId,
      stock: product.stock,
      isActive: product.isActive
    });
  }

  deleteProduct(id: string): void {
    Swal.fire({
      title: '¿Estás seguro?',
      text: 'Esta acción no se puede deshacer',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.deleteProductUseCase.execute(id).subscribe({
          next: () => {
            Swal.fire({
              title: '¡Eliminado!',
              text: 'El producto ha sido eliminado correctamente',
              icon: 'success',
              timer: 2000,
              showConfirmButton: false
            });
            this.loadData();
          },
          error: (error) => {
            console.error('Error deleting product:', error);
            Swal.fire({
              title: 'Error',
              text: 'No se pudo eliminar el producto',
              icon: 'error'
            });
          }
        });
      }
    });
  }

  resetForm(): void {
    this.productForm.reset();
    this.productForm.patchValue({ isActive: true, price: 0, stock: 0, sku: '' });
    
    // Reset images array to single empty control
    while (this.imagesUrl.length !== 0) {
      this.imagesUrl.removeAt(0);
    }
    this.imagesUrl.push(this.fb.control(''));
    
    this.isEditing = false;
    this.editingId = null;
    this.isLoading = false;
  }

  // Product Detail Modal Methods
  showProductDetail(product: any): void {
    this.selectedProduct = product;
    this.isProductDetailVisible = true;
  }

  closeProductDetail(): void {
    this.isProductDetailVisible = false;
    this.selectedProduct = null;
  }

  onAddToCart(product: Product): void {
    Swal.fire({
      title: '¡Agregado!',
      text: `${product.name} agregado al carrito`,
      icon: 'success',
      timer: 1500,
      showConfirmButton: false
    });
  }

  // Search and Filter Methods
  onSearch(event: any): void {
    this.searchTerm = event.target.value;
    this.loadData();
  }

  onCategoryFilter(categoryId: string): void {
    this.selectedCategoryFilter = categoryId;
    this.loadData();
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedCategoryFilter = '';
    this.loadData();
  }

  // Utility Methods
  duplicateProduct(product: Product): void {
    const duplicatedProduct = {
      ...product,
      name: `${product.name} (Copia)`,
      id: undefined // Remove ID so it creates a new product
    };
    
    // Set form values for the duplicated product
    this.isEditing = false;
    this.editingId = null;
    
    // Clear existing images array
    while (this.imagesUrl.length !== 0) {
      this.imagesUrl.removeAt(0);
    }
    
    this.productForm.patchValue({
      sku: `${duplicatedProduct.sku}-copy`,
      name: duplicatedProduct.name,
      description: duplicatedProduct.description,
      price: duplicatedProduct.price,
      categoryId: duplicatedProduct.categoryId,
      stock: duplicatedProduct.stock,
      isActive: duplicatedProduct.isActive
    });

    Swal.fire({
      title: 'Producto Duplicado',
      text: 'El producto ha sido duplicado en el formulario. Puedes modificarlo y guardarlo.',
      icon: 'info',
      timer: 3000,
      showConfirmButton: false
    });
  }

  toggleProductStatus(product: Product): void {
    const newStatus = !product.isActive;
    this.updateProductUseCase.execute(product.id, { ...product, isActive: newStatus }).subscribe({
      next: () => {
        Swal.fire({
          title: '¡Actualizado!',
          text: `Producto ${newStatus ? 'activado' : 'desactivado'} correctamente`,
          icon: 'success',
          timer: 2000,
          showConfirmButton: false
        });
        this.loadData();
      },
      error: (error) => {
        console.error('Error updating product status:', error);
        Swal.fire({
          title: 'Error',
          text: 'No se pudo actualizar el estado del producto',
          icon: 'error'
        });
      }
    });
  }
}
