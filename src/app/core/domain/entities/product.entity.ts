export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  price: number;
  categoryId: string;
  isActive: boolean;
  createAt: Date;
  updateAt: Date;
  category: Category;
  imageUrl: string;
  stock: number;
}

export interface Category {
  id: string;
  name: string;
  parentCategoryId: string;
  isActive: boolean;
  createAt: string;
}