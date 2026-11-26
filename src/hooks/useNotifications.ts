import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import * as repo from '@/repositories/notifications'
import type { AppNotification } from '@/repositories/notifications'

export function useNotifications() {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState<AppNotification[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(async () => {
    if (!user) {
      setNotifications([])
      setLoading(false)
      return
    }
    try {
      setLoading(true)
      setError(null)
      setNotifications(await repo.getNotifications(user.id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar notificações')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    fetch()
  }, [fetch])

  const markRead = useCallback(
    async (id: string) => {
      if (!user) return
      await repo.markAsRead(id, user.id)
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      )
    },
    [user]
  )

  const markAll = useCallback(async () => {
    if (!user) return
    await repo.markAllRead(user.id)
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })))
  }, [user])

  const push = useCallback(
    async (title: string, message: string, type: repo.NotificationType = 'info') => {
      if (!user) throw new Error('Não autenticado')
      const n = await repo.createNotification({
        user_id: user.id,
        title,
        message,
        notification_type: type,
      })
      setNotifications((prev) => [n, ...prev])
      return n
    },
    [user]
  )

  const unread = notifications.filter((n) => !n.is_read).length

  return {
    notifications,
    unread,
    loading,
    error,
    refetch: fetch,
    markRead,
    markAll,
    push,
  }
}
