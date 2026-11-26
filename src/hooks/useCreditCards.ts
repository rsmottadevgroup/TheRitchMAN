import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import * as repo from '@/repositories/creditCards'
import type { CreditCard, Invoice } from '@/repositories/creditCards'

export function useCreditCards() {
  const { user } = useAuth()
  const [cards, setCards] = useState<CreditCard[]>([])
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(async () => {
    if (!user) {
      setCards([])
      setInvoices([])
      setLoading(false)
      return
    }
    try {
      setLoading(true)
      setError(null)
      const [c, inv] = await Promise.all([
        repo.getCreditCards(user.id),
        repo.getInvoices(user.id),
      ])
      setCards(c)
      setInvoices(inv)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar cartões')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    fetch()
  }, [fetch])

  const create = useCallback(
    async (input: Omit<CreditCard, 'id' | 'created_at' | 'user_id'>) => {
      if (!user) throw new Error('Não autenticado')
      const card = await repo.createCreditCard({ ...input, user_id: user.id })
      setCards((prev) => [...prev, card])
      return card
    },
    [user]
  )

  const remove = useCallback(
    async (id: string) => {
      if (!user) throw new Error('Não autenticado')
      await repo.deleteCreditCard(id, user.id)
      setCards((prev) => prev.filter((c) => c.id !== id))
    },
    [user]
  )

  const addInvoice = useCallback(
    async (input: Omit<Invoice, 'id' | 'created_at' | 'user_id'>) => {
      if (!user) throw new Error('Não autenticado')
      const inv = await repo.createInvoice({ ...input, user_id: user.id })
      setInvoices((prev) => [inv, ...prev])
      return inv
    },
    [user]
  )

  const totalLimit = cards.reduce((s, c) => s + Number(c.credit_limit), 0)

  return {
    cards,
    invoices,
    totalLimit,
    loading,
    error,
    refetch: fetch,
    create,
    remove,
    addInvoice,
  }
}
