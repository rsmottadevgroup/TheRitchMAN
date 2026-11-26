import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import * as repo from '@/repositories/assets'
import type { Asset, AssetType } from '@/types/database'

export function useAssets(assetType?: AssetType) {
  const { user } = useAuth()
  const [assets, setAssets] = useState<Asset[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(async () => {
    if (!user) {
      setAssets([])
      setLoading(false)
      return
    }
    try {
      setLoading(true)
      setError(null)
      setAssets(await repo.getAssets(user.id, assetType))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar ativos')
    } finally {
      setLoading(false)
    }
  }, [user, assetType])

  useEffect(() => {
    fetch()
  }, [fetch])

  const create = useCallback(
    async (input: Omit<Asset, 'id' | 'created_at' | 'updated_at' | 'user_id'>) => {
      if (!user) throw new Error('Não autenticado')
      const asset = await repo.createAsset({ ...input, user_id: user.id })
      setAssets((prev) => [asset, ...prev])
      return asset
    },
    [user]
  )

  const update = useCallback(
    async (id: string, updates: Partial<Asset>) => {
      if (!user) throw new Error('Não autenticado')
      const asset = await repo.updateAsset(id, user.id, updates)
      setAssets((prev) => prev.map((a) => (a.id === id ? asset : a)))
      return asset
    },
    [user]
  )

  const remove = useCallback(
    async (id: string) => {
      if (!user) throw new Error('Não autenticado')
      await repo.deleteAsset(id, user.id)
      setAssets((prev) => prev.filter((a) => a.id !== id))
    },
    [user]
  )

  const totalValue = repo.totalAssetsValue(assets)

  return { assets, totalValue, loading, error, refetch: fetch, create, update, remove }
}
