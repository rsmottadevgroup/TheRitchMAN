import { supabase } from '@/services/supabase/client'

export interface DocumentMeta {
  id: string
  user_id: string
  name: string
  document_type: string | null
  storage_path: string | null
  expiration_date: string | null
  related_asset_id: string | null
  notes: string | null
  created_at: string
}

export async function getDocuments(userId: string): Promise<DocumentMeta[]> {
  const { data, error } = await supabase
    .from('documents')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data ?? []) as DocumentMeta[]
}

export async function createDocument(
  input: Omit<DocumentMeta, 'id' | 'created_at'>
): Promise<DocumentMeta> {
  const { data, error } = await supabase
    .from('documents')
    .insert(input)
    .select()
    .single()

  if (error) throw error
  return data as DocumentMeta
}

export async function deleteDocument(id: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from('documents')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)

  if (error) throw error
}
