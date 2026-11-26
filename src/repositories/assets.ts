import { supabase } from '@/services/supabase/client'
import type { Asset, AssetType, Currency } from '@/types/database'

export async function getAssets(userId: string, assetType?: AssetType): Promise<Asset[]> {
  let query = supabase
    .from('assets')
    .select('*')
    .eq('user_id', userId)
    .order('current_market_value', { ascending: false })

  if (assetType) query = query.eq('asset_type', assetType)

  const { data, error } = await query
  if (error) throw error
  return data ?? []
}

export async function createAsset(
  input: Omit<Asset, 'id' | 'created_at' | 'updated_at'>
): Promise<Asset> {
  const { data, error } = await supabase
    .from('assets')
    .insert(input)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function updateAsset(
  id: string,
  userId: string,
  updates: Partial<Asset>
): Promise<Asset> {
  const { data, error } = await supabase
    .from('assets')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('user_id', userId)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteAsset(id: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from('assets')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)

  if (error) throw error
}

export function totalAssetsValue(assets: Asset[]): number {
  return assets.reduce((sum, a) => sum + Number(a.current_market_value), 0)
}
