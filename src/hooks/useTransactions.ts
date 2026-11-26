import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import * as txRepo from '@/repositories/transactions'
import type { Transaction, TransactionType } from '@/types/database'

export function useTransactions(options?: {
  accountId?: string
  type?: TransactionType
  limit?: number
  fromDate?: string
  toDate?: string
}) {
  const { user } = useAuth()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchTransactions = useCallback(async () => {
    if (!user) {
      setTransactions([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)
      const data = await txRepo.getTransactions(user.id, options)
      setTransactions(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar transações')
    } finally {
      setLoading(false)
    }
  }, [user, options?.accountId, options?.type, options?.limit, options?.fromDate, options?.toDate])

  useEffect(() => {
    fetchTransactions()
  }, [fetchTransactions])

  const createTransaction = useCallback(
    async (input: Omit<Parameters<typeof txRepo.createTransaction>[0], 'user_id'>) => {
      if (!user) throw new Error('Não autenticado')
      const tx = await txRepo.createTransaction({ ...input, user_id: user.id })
      setTransactions((prev) => [tx, ...prev])
      return tx
    },
    [user]
  )

  const updateTransaction = useCallback(
    async (
      id: string,
      updates: Partial<Pick<Transaction, 'description' | 'category_id' | 'transaction_date' | 'notes'>>
    ) => {
      if (!user) throw new Error('Não autenticado')
      const tx = await txRepo.updateTransaction(id, user.id, updates)
      setTransactions((prev) => prev.map((t) => (t.id === id ? tx : t)))
      return tx
    },
    [user]
  )

  const deleteTransaction = useCallback(
    async (id: string) => {
      if (!user) throw new Error('Não autenticado')
      await txRepo.deleteTransaction(id, user.id)
      setTransactions((prev) => prev.filter((t) => t.id !== id))
    },
    [user]
  )

  return {
    transactions,
    loading,
    error,
    refetch: fetchTransactions,
    createTransaction,
    updateTransaction,
    deleteTransaction,
  }
}
