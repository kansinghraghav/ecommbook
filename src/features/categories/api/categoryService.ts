import { categories } from '@/mocks/data/categories'
import type { Category } from '../types'

export interface CategoryService {
  getAll(): Promise<Category[]>
}

export const categoryService: CategoryService = {
  getAll: () => new Promise((resolve) => setTimeout(() => resolve([...categories]), 100)),
}
