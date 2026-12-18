export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface Profile {
  id: string;
  email: string;
  fullName: string;
  username?: string;
  city?: string;
  bio: string;
  avatarUrl?: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
}

export interface Ingredient {
  id: string;
  name: string;
  quantity: string;
  unit: string;
  sortOrder: number;
}

export interface RecipeStep {
  id: string;
  description: string;
  imageUrl?: string;
  sortOrder: number;
}

export interface Recipe {
  id: string;
  authorId: string;
  categoryId: string;
  title: string;
  description: string;
  imageUrl?: string;
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  difficulty: Difficulty;
  ingredients: Ingredient[];
  steps: RecipeStep[];
  likesCount: number;
  savesCount?: number;
  rating?: number;
  commentsCount: number;
  createdAt: string;
  recommended?: boolean;
}

export interface RecipeComment {
  id: string;
  recipeId: string;
  authorId: string;
  body: string;
  createdAt: string;
  updatedAt?: string;
}

export type Appearance = 'light' | 'dark' | 'system';

export interface Preferences {
  appearance: Appearance;
  notifications: boolean;
  showLikeCount: boolean;
  confirmDelete: boolean;
  defaultSort: 'newest' | 'popular';
}

export interface RecipeInput {
  title: string;
  description: string;
  imageUrl?: string;
  categoryId: string;
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  difficulty: Difficulty;
  ingredients: Ingredient[];
  steps: RecipeStep[];
}
