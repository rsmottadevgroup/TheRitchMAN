import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import * as repo from '@/repositories/liabilities'
import type { Liability } from '@/types/database'

export function useLiabilities() {
  const { user } = useAuth()
  const [liabilities, setLiabilities] = useState<Liability[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(async () => {
    if (!user) {
      setLiabilities([])
      setLoading(false)
      return
    }
    try {
      setLoading(true)
      setError(null)
      setLiabilities(await repo.getLiabilities(user.id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar dívidas')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    fetch()
  }, [fetch])

  const create = useCallback(
    async (input: Omit<Liability, 'id' | 'created_at' | 'user_id'>) => {
      if (!user) throw new Error('Não autenticado')
      const item = await repo.createLiability({ ...input, user_id: user.id })
      setLiabilities((prev) => [item, ...prev])
      return item
    },
    [user]
  )

  const update = useCallback(
    async (id: string, updates: Partial<Liability>) => {
      if (!user) throw new Error('Não autenticado')
      const item = await repo.updateLiability(id, user.id, updates)
      setLiabilities((prev) => prev.map((l) => (l.id === id ? item : l)))
      return item
    },
    [user]
  )

  const remove = useCallback(
    async (id: string) => {
      if (!user) throw new Error('Não autenticado')
      await repo.deleteLiability(id, user.id)
      setLiabilities((prev) => prev.filter((l) => l.id !== id))
    },
    [user]
  )

  const total = repo.totalLiabilities(liabilities)

  return { liabilities, total, loading, error, refetch: fetch, create, update, remove }
}
