import { supabase } from '@/services/supabase/client'

export type NotificationType =
  | 'info'
  | 'alert'
  | 'success'
  | 'warning'
  | 'goal'
  | 'document'
  | 'invoice'
  | 'recurring'

export interface AppNotification {
  id: string
  user_id: string
  title: string
  message: string
  notification_type: NotificationType
  is_read: boolean
  created_at: string
}

export async function getNotifications(userId: string): Promise<AppNotification[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) throw error
  return (data ?? []) as AppNotification[]
}

export async function createNotification(
  input: Omit<AppNotification, 'id' | 'created_at' | 'is_read'> & { is_read?: boolean }
): Promise<AppNotification> {
  const { data, error } = await supabase
    .from('notifications')
    .insert({ ...input, is_read: input.is_read ?? false })
    .select()
    .single()

  if (error) throw error
  return data as AppNotification
}

export async function markAsRead(id: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', id)
    .eq('user_id', userId)

  if (error) throw error
}

export async function markAllRead(userId: string): Promise<void> {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('user_id', userId)
    .eq('is_read', false)

  if (error) throw error
}
