import { categoryService } from '../api/categoryService'
import { useAsync } from '@/shared/hooks/useAsync'

export const useCategories = () => useAsync(() => categoryService.getAll())
