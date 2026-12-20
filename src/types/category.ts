export interface Category {
  id: number;
  name: string;
  description?: string;
  isPublish: boolean;
  createdAt?: string;
  updatedAt?: string;
  parentId?: number;
}

export interface CategoryWithChildren {
  id: number;
  name: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
  isPublish: boolean;
  childrens: Category[];
}
