import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import * as categoriesRepo from '@/repositories/categories'
import type { Category } from '@/types/database'

export function useCategories(type?: 'income' | 'expense') {
  const { user } = useAuth()
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchCategories = useCallback(async () => {
    if (!user) {
      setCategories([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)
      // Seed defaults on first access if empty
      await categoriesRepo.seedDefaultCategories(user.id)
      const data = await categoriesRepo.getCategories(user.id, type)
      setCategories(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar categorias')
    } finally {
      setLoading(false)
    }
  }, [user, type])

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  return {
    categories,
    loading,
    error,
    refetch: fetchCategories,
  }
}
