import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import * as repo from '@/repositories/goals'
import type { Goal } from '@/types/database'
import { calculateGoalProgress } from '@/services/finance/calculations'

export function useGoals() {
  const { user } = useAuth()
  const [goals, setGoals] = useState<Goal[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(async () => {
    if (!user) {
      setGoals([])
      setLoading(false)
      return
    }
    try {
      setLoading(true)
      setError(null)
      setGoals(await repo.getGoals(user.id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar metas')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    fetch()
  }, [fetch])

  const create = useCallback(
    async (input: Omit<Goal, 'id' | 'created_at' | 'user_id'>) => {
      if (!user) throw new Error('Não autenticado')
      const item = await repo.createGoal({ ...input, user_id: user.id })
      setGoals((prev) => [item, ...prev])
      return item
    },
    [user]
  )

  const update = useCallback(
    async (id: string, updates: Partial<Goal>) => {
      if (!user) throw new Error('Não autenticado')
      const item = await repo.updateGoal(id, user.id, updates)
      setGoals((prev) => prev.map((g) => (g.id === id ? item : g)))
      return item
    },
    [user]
  )

  const remove = useCallback(
    async (id: string) => {
      if (!user) throw new Error('Não autenticado')
      await repo.deleteGoal(id, user.id)
      setGoals((prev) => prev.filter((g) => g.id !== id))
    },
    [user]
  )

  const withProgress = goals.map((g) => ({
    ...g,
    progress: calculateGoalProgress(Number(g.current_amount), Number(g.target_amount)),
  }))

  return { goals, withProgress, loading, error, refetch: fetch, create, update, remove }
}
