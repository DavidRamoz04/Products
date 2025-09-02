export interface Category {
  id: string;
  name: string;
  parentCategoryId: string;
  isActive: boolean;
  description: string;
  imageUrl?: string;
  createAt: Date;
  updatedAt: Date;
}
