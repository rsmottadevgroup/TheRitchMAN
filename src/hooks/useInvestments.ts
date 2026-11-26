import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import * as repo from '@/repositories/investments'
import type { Investment } from '@/types/database'
import { enrichInvestment } from '@/repositories/investments'

export function useInvestments() {
  const { user } = useAuth()
  const [investments, setInvestments] = useState<Investment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(async () => {
    if (!user) {
      setInvestments([])
      setLoading(false)
      return
    }
    try {
      setLoading(true)
      setError(null)
      setInvestments(await repo.getInvestments(user.id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar investimentos')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    fetch()
  }, [fetch])

  const create = useCallback(
    async (input: Omit<Investment, 'id' | 'created_at' | 'user_id'>) => {
      if (!user) throw new Error('Não autenticado')
      const inv = await repo.createInvestment({ ...input, user_id: user.id })
      setInvestments((prev) => [inv, ...prev])
      return inv
    },
    [user]
  )

  const update = useCallback(
    async (id: string, updates: Partial<Investment>) => {
      if (!user) throw new Error('Não autenticado')
      const inv = await repo.updateInvestment(id, user.id, updates)
      setInvestments((prev) => prev.map((i) => (i.id === id ? inv : i)))
      return inv
    },
    [user]
  )

  const remove = useCallback(
    async (id: string) => {
      if (!user) throw new Error('Não autenticado')
      await repo.deleteInvestment(id, user.id)
      setInvestments((prev) => prev.filter((i) => i.id !== id))
    },
    [user]
  )

  const enriched = investments.map(enrichInvestment)
  const totalInvested = enriched.reduce((s, i) => s + i.investedValue, 0)
  const totalCurrent = enriched.reduce((s, i) => s + i.currentValue, 0)

  return {
    investments,
    enriched,
    totalInvested,
    totalCurrent,
    loading,
    error,
    refetch: fetch,
    create,
    update,
    remove,
  }
}
