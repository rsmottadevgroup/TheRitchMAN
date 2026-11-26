import { Bell, Loader2, CheckCheck } from 'lucide-react'
import { useNotifications } from '@/hooks/useNotifications'
import { Button } from '@/components/ui/Button'
import { cn } from '@/utils/cn'

export function NotificationsPage() {
  const { notifications, unread, loading, error, markRead, markAll, refetch, push } =
    useNotifications()

  return (
    <div className="space-y-6 pt-2">
      <header className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--color-soft-white)]">Notificações</h1>
          <p className="mt-1 text-sm text-[var(--color-mid-gray)]">
            {unread > 0 ? `${unread} não lida(s)` : 'Todas lidas'}
          </p>
        </div>
        <div className="flex gap-2">
          {unread > 0 && (
            <Button size="sm" variant="outline" onClick={() => markAll()}>
              <CheckCheck size={16} />
              Ler todas
            </Button>
          )}
        </div>
      </header>

      <Button
        size="sm"
        variant="secondary"
        onClick={async () => {
          await push(
            'Bem-vindo ao THE RITCHMAN',
            'Sistema de notificações ativo. Alertas de faturas, metas e documentos aparecerão aqui.',
            'info'
          )
        }}
      >
        Gerar notificação de teste
      </Button>

      {loading && (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--color-red-primary)]" />
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-[var(--color-red-primary)]/30 p-4 text-sm text-[var(--color-red-primary)]">
          {error}
          <button onClick={refetch} className="ml-2 underline">
            Tentar novamente
          </button>
        </div>
      )}

      {!loading && notifications.length === 0 && (
        <div className="rounded-2xl border border-dashed border-[var(--color-border-subtle)] p-10 text-center">
          <Bell className="mx-auto mb-3 text-[var(--color-mid-gray)]" size={28} />
          <p className="text-sm text-[var(--color-mid-gray)]">Nenhuma notificação</p>
        </div>
      )}

      <ul className="space-y-2">
        {notifications.map((n) => (
          <li
            key={n.id}
            className={cn(
              'rounded-xl border border-[var(--color-border)] px-4 py-3',
              n.is_read ? 'bg-[var(--color-black-secondary)]/50' : 'bg-[var(--color-graphite)]'
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-medium text-[var(--color-soft-white)]">{n.title}</p>
                <p className="mt-0.5 text-xs text-[var(--color-mid-gray)]">{n.message}</p>
                <p className="mt-1 text-[10px] text-[var(--color-mid-gray)]">
                  {new Date(n.created_at).toLocaleString('pt-BR')} · {n.notification_type}
                </p>
              </div>
              {!n.is_read && (
                <button
                  type="button"
                  onClick={() => markRead(n.id)}
                  className="shrink-0 text-[10px] text-[var(--color-red-primary)] underline"
                >
                  Marcar lida
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
