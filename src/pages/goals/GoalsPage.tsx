import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Target, Plus, X, Loader2, Trash2 } from 'lucide-react'
import { useGoals } from '@/hooks/useGoals'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { formatCurrency } from '@/services/finance/calculations'
import { cn } from '@/utils/cn'

export function GoalsPage() {
  const { withProgress, loading, create, update, remove } = useGoals()
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [name, setName] = useState('')
  const [target, setTarget] = useState('')
  const [current, setCurrent] = useState('')
  const [deadline, setDeadline] = useState('')
  const [category, setCategory] = useState('')

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    const t = parseFloat(target.replace(',', '.')) || 0
    if (!name.trim() || t <= 0) return
    setSubmitting(true)
    try {
      await create({
        name: name.trim(),
        target_amount: t,
        current_amount: parseFloat(current.replace(',', '.')) || 0,
        deadline: deadline || null,
        category: category.trim() || null,
        status: 'active',
      })
      setShowForm(false)
      setName('')
      setTarget('')
      setCurrent('')
      setDeadline('')
      setCategory('')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 pt-2">
      <header className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--color-soft-white)]">Metas</h1>
          <p className="mt-1 text-sm text-[var(--color-mid-gray)]">Objetivos financeiros</p>
        </div>
        <Button size="sm" onClick={() => setShowForm(true)}>
          <Plus size={16} /> Meta
        </Button>
      </header>

      {loading && (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--color-red-primary)]" />
        </div>
      )}

      {!loading && withProgress.length === 0 && (
        <div className="rounded-2xl border border-dashed border-[var(--color-border-subtle)] p-10 text-center">
          <Target className="mx-auto mb-3 text-[var(--color-mid-gray)]" size={28} />
          <p className="text-sm text-[var(--color-mid-gray)]">Nenhuma meta cadastrada</p>
        </div>
      )}

      <ul className="space-y-3">
        {withProgress.map((g) => (
          <li
            key={g.id}
            className="rounded-xl border border-[var(--color-border)] bg-[var(--color-black-secondary)] p-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-medium text-[var(--color-soft-white)]">{g.name}</p>
                <p className="text-xs text-[var(--color-mid-gray)]">
                  {formatCurrency(Number(g.current_amount))} de {formatCurrency(Number(g.target_amount))}
                  {g.deadline
                    ? ` · até ${new Date(g.deadline + 'T12:00:00').toLocaleDateString('pt-BR')}`
                    : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  if (confirm('Excluir meta?')) await remove(g.id)
                }}
                className="p-1.5 text-[var(--color-mid-gray)] hover:text-[var(--color-red-primary)]"
              >
                <Trash2 size={16} />
              </button>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--color-graphite)]">
              <div
                className={cn(
                  'h-full rounded-full transition-all',
                  g.progress >= 100 ? 'bg-[var(--color-positive)]' : 'bg-[var(--color-red-primary)]'
                )}
                style={{ width: `${Math.min(100, g.progress)}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-[var(--color-mid-gray)]">
              <span>{g.progress}%</span>
              {g.status === 'active' && g.progress < 100 && (
                <button
                  type="button"
                  className="text-[var(--color-red-primary)] underline"
                  onClick={async () => {
                    const v = prompt('Atualizar valor atual:', String(g.current_amount))
                    if (v != null) {
                      const n = parseFloat(v.replace(',', '.'))
                      if (!isNaN(n)) {
                        await update(g.id, {
                          current_amount: n,
                          status: n >= Number(g.target_amount) ? 'completed' : 'active',
                        })
                      }
                    }
                  }}
                >
                  Atualizar progresso
                </button>
              )}
              {g.status === 'completed' && (
                <span className="text-[var(--color-positive)]">Concluída</span>
              )}
            </div>
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {showForm && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-black/70" onClick={() => setShowForm(false)} />
            <motion.div
              className="relative z-10 w-full max-w-md rounded-t-2xl border border-[var(--color-border)] bg-[var(--color-black-secondary)] p-5 sm:rounded-2xl"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
            >
              <div className="mb-4 flex justify-between">
                <h2 className="text-lg font-medium text-[var(--color-soft-white)]">Nova meta</h2>
                <button onClick={() => setShowForm(false)} className="p-1.5 text-[var(--color-mid-gray)]">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleCreate} className="space-y-3">
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome da meta" required disabled={submitting} />
                <Input value={target} onChange={(e) => setTarget(e.target.value)} placeholder="Valor alvo" inputMode="decimal" required disabled={submitting} />
                <Input value={current} onChange={(e) => setCurrent(e.target.value)} placeholder="Valor atual" inputMode="decimal" disabled={submitting} />
                <Input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} disabled={submitting} />
                <Input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Categoria (opcional)" disabled={submitting} />
                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting ? <Loader2 className="animate-spin" size={18} /> : 'Salvar'}
                </Button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
