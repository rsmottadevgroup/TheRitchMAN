import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import * as accountsRepo from '@/repositories/accounts'
import type { Account } from '@/types/database'

export function useAccounts() {
  const { user } = useAuth()
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAccounts = useCallback(async () => {
    if (!user) {
      setAccounts([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)
      const data = await accountsRepo.getAccounts(user.id)
      setAccounts(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar contas')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    fetchAccounts()
  }, [fetchAccounts])

  const createAccount = useCallback(
    async (data: Parameters<typeof accountsRepo.createAccount>[0]) => {
      if (!user) throw new Error('Não autenticado')
      const account = await accountsRepo.createAccount({
        ...data,
        user_id: user.id,
      })
      setAccounts((prev) => [...prev, account])
      return account
    },
    [user]
  )

  const updateAccount = useCallback(
    async (id: string, updates: Partial<Account>) => {
      const account = await accountsRepo.updateAccount(id, updates)
      setAccounts((prev) => prev.map((a) => (a.id === id ? account : a)))
      return account
    },
    []
  )

  const deleteAccount = useCallback(async (id: string) => {
    await accountsRepo.deleteAccount(id)
    setAccounts((prev) => prev.filter((a) => a.id !== id))
  }, [])

  return {
    accounts,
    loading,
    error,
    refetch: fetchAccounts,
    createAccount,
    updateAccount,
    deleteAccount,
  }
}
