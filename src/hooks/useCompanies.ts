import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import * as repo from '@/repositories/companies'
import type { Company } from '@/repositories/companies'

export function useCompanies() {
  const { user } = useAuth()
  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(async () => {
    if (!user) {
      setCompanies([])
      setLoading(false)
      return
    }
    try {
      setLoading(true)
      setError(null)
      setCompanies(await repo.getCompanies(user.id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar empresas')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    fetch()
  }, [fetch])

  const create = useCallback(
    async (input: Omit<Company, 'id' | 'created_at' | 'user_id'>) => {
      if (!user) throw new Error('Não autenticado')
      const item = await repo.createCompany({ ...input, user_id: user.id })
      setCompanies((prev) => [...prev, item])
      return item
    },
    [user]
  )

  const remove = useCallback(
    async (id: string) => {
      if (!user) throw new Error('Não autenticado')
      await repo.deleteCompany(id, user.id)
      setCompanies((prev) => prev.filter((c) => c.id !== id))
    },
    [user]
  )

  return { companies, loading, error, refetch: fetch, create, remove }
}
