import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import * as recurringRepo from '@/repositories/recurring'
import type { RecurringTransaction } from '@/repositories/recurring'

export function useRecurring() {
  const { user } = useAuth()
  const [items, setItems] = useState<RecurringTransaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(async () => {
    if (!user) {
      setItems([])
      setLoading(false)
      return
    }
    try {
      setLoading(true)
      setError(null)
      const data = await recurringRepo.getRecurring(user.id)
      setItems(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar recorrências')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    fetch()
  }, [fetch])

  const create = useCallback(
    async (input: Parameters<typeof recurringRepo.createRecurring>[0]) => {
      if (!user) throw new Error('Não autenticado')
      const item = await recurringRepo.createRecurring({ ...input, user_id: user.id })
      setItems((prev) => [...prev, item].sort((a, b) => a.next_execution_date.localeCompare(b.next_execution_date)))
      return item
    },
    [user]
  )

  const remove = useCallback(
    async (id: string) => {
      if (!user) throw new Error('Não autenticado')
      await recurringRepo.deleteRecurring(id, user.id)
      setItems((prev) => prev.filter((i) => i.id !== id))
    },
    [user]
  )

  const toggle = useCallback(
    async (id: string, isActive: boolean) => {
      if (!user) throw new Error('Não autenticado')
      await recurringRepo.toggleRecurring(id, user.id, isActive)
      setItems((prev) => prev.map((i) => (i.id === id ? { ...i, is_active: isActive } : i)))
    },
    [user]
  )

  return { items, loading, error, refetch: fetch, create, remove, toggle }
}
