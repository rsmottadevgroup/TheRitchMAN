import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Briefcase, Plus, X, Loader2, Trash2 } from 'lucide-react'
import { useCompanies } from '@/hooks/useCompanies'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { formatCurrency } from '@/services/finance/calculations'
import type { Currency } from '@/types/database'

const CURRENCIES: Currency[] = ['BRL', 'USD', 'EUR', 'GBP', 'CHF']

export function CompaniesPage() {
  const { companies, loading, create, remove } = useCompanies()
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [name, setName] = useState('')
  const [reg, setReg] = useState('')
  const [ownership, setOwnership] = useState('100')
  const [value, setValue] = useState('')
  const [currency, setCurrency] = useState<Currency>('BRL')
  const [description, setDescription] = useState('')

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    setSubmitting(true)
    try {
      await create({
        name: name.trim(),
        registration_number: reg.trim() || null,
        ownership_percentage: parseFloat(ownership) || 100,
        estimated_value: parseFloat(value.replace(',', '.')) || 0,
        currency,
        description: description.trim() || null,
      })
      setShowForm(false)
      setName('')
      setReg('')
      setOwnership('100')
      setValue('')
      setDescription('')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 pt-2">
      <header className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--color-soft-white)]">Empresas</h1>
          <p className="mt-1 text-sm text-[var(--color-mid-gray)]">
            Participações societárias
          </p>
        </div>
        <Button size="sm" onClick={() => setShowForm(true)}>
          <Plus size={16} /> Empresa
        </Button>
      </header>

      {loading && (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--color-red-primary)]" />
        </div>
      )}

      {!loading && companies.length === 0 && (
        <div className="rounded-2xl border border-dashed border-[var(--color-border-subtle)] p-10 text-center">
          <Briefcase className="mx-auto mb-3 text-[var(--color-mid-gray)]" size={28} />
          <p className="text-sm text-[var(--color-mid-gray)]">
            Nenhuma empresa cadastrada. Use o nome da empresa nos comandos de voz.
          </p>
        </div>
      )}

      <ul className="space-y-3">
        {companies.map((c) => (
          <li
            key={c.id}
            className="flex items-center justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-black-secondary)] p-4"
          >
            <div>
              <p className="font-medium text-[var(--color-soft-white)]">{c.name}</p>
              <p className="text-xs text-[var(--color-mid-gray)]">
                {c.ownership_percentage}% · {c.registration_number || 'sem CNPJ'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <p className="font-semibold tabular-nums text-[var(--color-soft-white)]">
                {formatCurrency(Number(c.estimated_value), c.currency)}
              </p>
              <button
                type="button"
                onClick={async () => {
                  if (confirm(`Excluir "${c.name}"?`)) await remove(c.id)
                }}
                className="p-1.5 text-[var(--color-mid-gray)] hover:text-[var(--color-red-primary)]"
              >
                <Trash2 size={16} />
              </button>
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
                <h2 className="text-lg font-medium text-[var(--color-soft-white)]">Nova empresa</h2>
                <button onClick={() => setShowForm(false)} className="p-1.5 text-[var(--color-mid-gray)]">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleCreate} className="space-y-3">
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome da empresa" required disabled={submitting} />
                <Input value={reg} onChange={(e) => setReg(e.target.value)} placeholder="CNPJ / registro" disabled={submitting} />
                <div className="grid grid-cols-2 gap-2">
                  <Input value={ownership} onChange={(e) => setOwnership(e.target.value)} placeholder="% participação" inputMode="decimal" disabled={submitting} />
                  <Input value={value} onChange={(e) => setValue(e.target.value)} placeholder="Valor estimado" inputMode="decimal" disabled={submitting} />
                </div>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as Currency)}
                  className="h-11 w-full rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-black-secondary)] px-2 text-sm text-[var(--color-soft-white)]"
                  disabled={submitting}
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Descrição" disabled={submitting} />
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
