import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Observable, BehaviorSubject, catchError, of } from 'rxjs';
import { Category } from '../../../domain/entities/category.entity';
import { GetCategoriesUseCase, CreateCategoryUseCase, UpdateCategoryUseCase, DeleteCategoryUseCase, FilterCategoriesUseCase } from '../../../domain/use-cases/category-crud.use-cases';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-category-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './category-management.component.html',
  styleUrls: ['./category-management.component.scss']
})
export class CategoryManagementComponent implements OnInit {
  categories$!: Observable<Category[]>;
  categoryForm: FormGroup;
  isEditing = false;
  editingId: string | null = null;
  isLoading = false;
  error$ = new BehaviorSubject<string | null>(null);
  searchTerm = '';

  constructor(
    private fb: FormBuilder,
    private getCategoriesUseCase: GetCategoriesUseCase,
    private createCategoryUseCase: CreateCategoryUseCase,
    private updateCategoryUseCase: UpdateCategoryUseCase,
    private deleteCategoryUseCase: DeleteCategoryUseCase,
    private filterCategoriesUseCase: FilterCategoriesUseCase
  ) {
    this.categoryForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      description: ['', [Validators.required]],
      imageUrl: ['']
    });
  }

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.error$.next(null);
    
    if (this.searchTerm) {
      this.categories$ = this.filterCategoriesUseCase.execute({ name: this.searchTerm }).pipe(
        catchError(error => {
          console.error('Error filtering categories:', error);
          this.error$.next('Error al filtrar categorías');
          return of([]);
        })
      );
    } else {
      this.categories$ = this.getCategoriesUseCase.execute().pipe(
        catchError(error => {
          console.error('Error loading categories:', error);
          this.error$.next('Error al cargar categorías');
          return of([]);
        })
      );
    }
  }

  onSubmit(): void {
    if (this.categoryForm.valid) {
      this.isLoading = true;
      const formValue = this.categoryForm.value;

      if (this.isEditing && this.editingId) {
        this.updateCategoryUseCase.execute(this.editingId, formValue).subscribe({
          next: () => {
            Swal.fire({
              title: '¡Éxito!',
              text: 'Categoría actualizada correctamente',
              icon: 'success',
              timer: 2000,
              showConfirmButton: false
            });
            this.resetForm();
            this.loadCategories();
          },
          error: (error) => {
            console.error('Error updating category:', error);
            Swal.fire({
              title: 'Error',
              text: 'No se pudo actualizar la categoría',
              icon: 'error'
            });
            this.isLoading = false;
          }
        });
      } else {
        this.createCategoryUseCase.execute(formValue).subscribe({
          next: () => {
            Swal.fire({
              title: '¡Éxito!',
              text: 'Categoría creada correctamente',
              icon: 'success',
              timer: 2000,
              showConfirmButton: false
            });
            this.resetForm();
            this.loadCategories();
          },
          error: (error) => {
            console.error('Error creating category:', error);
            Swal.fire({
              title: 'Error',
              text: 'No se pudo crear la categoría',
              icon: 'error'
            });
            this.isLoading = false;
          }
        });
      }
    }
  }

  editCategory(category: Category): void {
    this.isEditing = true;
    this.editingId = category.id;
    this.categoryForm.patchValue({
      name: category.name,
      description: category.description,
      imageUrl: category.imageUrl
    });
  }

  deleteCategory(id: string): void {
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
        this.deleteCategoryUseCase.execute(id).subscribe({
          next: () => {
            Swal.fire({
              title: '¡Eliminada!',
              text: 'La categoría ha sido eliminada correctamente',
              icon: 'success',
              timer: 2000,
              showConfirmButton: false
            });
            this.loadCategories();
          },
          error: (error) => {
            console.error('Error deleting category:', error);
            Swal.fire({
              title: 'Error',
              text: 'No se pudo eliminar la categoría',
              icon: 'error'
            });
          }
        });
      }
    });
  }

  onSearch(event: any): void {
    this.searchTerm = event.target.value;
    this.loadCategories();
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.loadCategories();
  }

  viewCategoryDetails(category: Category): void {
    Swal.fire({
      title: category.name,
      html: `
        <div style="text-align: left;">
          <p><strong>Descripción:</strong> ${category.description}</p>
          <p><strong>ID:</strong> ${category.id}</p>
          <p><strong>Creado:</strong> ${new Date(category.createAt).toLocaleDateString()}</p>
          <p><strong>Actualizado:</strong> ${new Date(category.updatedAt).toLocaleDateString()}</p>
          ${category.imageUrl ? `<img src="${category.imageUrl}" alt="${category.name}" style="width: 100%; max-width: 300px; border-radius: 8px; margin-top: 10px;">` : ''}
        </div>
      `,
      showCloseButton: true,
      showConfirmButton: false,
      width: 500
    });
  }

  resetForm(): void {
    this.categoryForm.reset();
    this.isEditing = false;
    this.editingId = null;
    this.isLoading = false;
  }
}
