import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Product } from '../../../domain/entities/product.entity';
import { Category } from '../../../domain/entities/category.entity';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-detail.component.html',
  styleUrls: ['./product-detail.component.scss']
})
export class ProductDetailComponent {
  @Input() product!: Product;
  @Input() categoryName: string = '';
  @Input() isVisible: boolean = false;
  @Output() close = new EventEmitter<void>();
  @Output() addToCart = new EventEmitter<Product>();

  selectedImageIndex = 0;

  selectImage(index: number): void {
    this.selectedImageIndex = index;
  }

  onClose(): void {
    this.close.emit();
  }

  onAddToCart(): void {
    if (this.product && this.product.stock > 0) {
      this.addToCart.emit(this.product);
    }
  }

  get currentImage(): string {
    if (!this.product?.imageUrl || this.product.imageUrl.length === 0) {
      return '/assets/placeholder.jpg';
    }
    return this.product.imageUrl[this.selectedImageIndex] || this.product.imageUrl[0];
  }

  get isOutOfStock(): boolean {
    return this.product?.stock === 0;
  }

  get isLowStock(): boolean {
    return this.product?.stock > 0 && this.product?.stock <= 5;
  }
}
