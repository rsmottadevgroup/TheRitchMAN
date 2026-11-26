import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { TrendingUp, Plus, X, Loader2, Trash2 } from 'lucide-react'
import { useInvestments } from '@/hooks/useInvestments'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { formatCurrency, formatPercent } from '@/services/finance/calculations'
import type { InvestmentAssetType, Currency } from '@/types/database'
import { cn } from '@/utils/cn'

const ASSET_TYPES: { value: InvestmentAssetType; label: string }[] = [
  { value: 'stock', label: 'Ações' },
  { value: 'fii', label: 'FIIs' },
  { value: 'etf', label: 'ETFs' },
  { value: 'cdb', label: 'CDB' },
  { value: 'lci', label: 'LCI' },
  { value: 'lca', label: 'LCA' },
  { value: 'treasury', label: 'Tesouro Direto' },
  { value: 'fund', label: 'Fundos' },
  { value: 'crypto', label: 'Criptomoedas' },
  { value: 'international', label: 'Internacional' },
  { value: 'other', label: 'Outros' },
]

const CURRENCIES: Currency[] = ['BRL', 'USD', 'EUR', 'GBP', 'CHF']

export function InvestmentsPage() {
  const { enriched, totalInvested, totalCurrent, loading, error, create, remove, refetch } =
    useInvestments()
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const [name, setName] = useState('')
  const [assetType, setAssetType] = useState<InvestmentAssetType>('stock')
  const [institution, setInstitution] = useState('')
  const [ticker, setTicker] = useState('')
  const [quantity, setQuantity] = useState('')
  const [avgPrice, setAvgPrice] = useState('')
  const [currentPrice, setCurrentPrice] = useState('')
  const [currency, setCurrency] = useState<Currency>('BRL')
  const [purchaseDate, setPurchaseDate] = useState('')

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setFormError(null)
    const qty = parseFloat(quantity.replace(',', '.')) || 0
    const avg = parseFloat(avgPrice.replace(',', '.')) || 0
    const cur = parseFloat(currentPrice.replace(',', '.')) || avg
    if (!name.trim() || qty <= 0) {
      setFormError('Nome e quantidade são obrigatórios')
      return
    }
    setSubmitting(true)
    try {
      await create({
        account_id: null,
        name: name.trim(),
        asset_type: assetType,
        institution: institution.trim() || null,
        ticker: ticker.trim() || null,
        quantity: qty,
        average_purchase_price: avg,
        current_unit_price: cur,
        currency,
        purchase_date: purchaseDate || null,
        maturity_date: null,
        notes: null,
      })
      setShowForm(false)
      resetForm()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Erro ao salvar')
    } finally {
      setSubmitting(false)
    }
  }

  function resetForm() {
    setName('')
    setAssetType('stock')
    setInstitution('')
    setTicker('')
    setQuantity('')
    setAvgPrice('')
    setCurrentPrice('')
    setCurrency('BRL')
    setPurchaseDate('')
  }

  const totalReturn = totalCurrent - totalInvested
  const totalPercent = totalInvested > 0 ? (totalReturn / totalInvested) * 100 : 0

  return (
    <div className="space-y-6 pt-2">
      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start justify-between"
      >
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-soft-white)]">
            Investimentos
          </h1>
          <p className="mt-1 text-sm text-[var(--color-mid-gray)]">
            Carteira de ativos financeiros
          </p>
        </div>
        <Button size="sm" onClick={() => setShowForm(true)}>
          <Plus size={16} />
          Ativo
        </Button>
      </motion.header>

      {/* Summary */}
      {!loading && enriched.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 gap-3"
        >
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-graphite)] p-4">
            <p className="text-[10px] uppercase tracking-wider text-[var(--color-mid-gray)]">
              Valor investido
            </p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-[var(--color-soft-white)]">
              {formatCurrency(totalInvested)}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-graphite)] p-4">
            <p className="text-[10px] uppercase tracking-wider text-[var(--color-mid-gray)]">
              Valor atual
            </p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-[var(--color-soft-white)]">
              {formatCurrency(totalCurrent)}
            </p>
            <p
              className={cn(
                'mt-0.5 text-xs tabular-nums',
                totalReturn >= 0 ? 'text-[var(--color-positive)]' : 'text-[var(--color-red-primary)]'
              )}
            >
              {formatPercent(totalPercent)}
            </p>
          </div>
        </motion.section>
      )}

      {loading && (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--color-red-primary)]" />
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-[var(--color-red-primary)]/30 bg-[var(--color-red-primary)]/10 p-4 text-center text-sm text-[var(--color-red-primary)]">
          {error}
          <button onClick={refetch} className="ml-2 underline">
            Tentar novamente
          </button>
        </div>
      )}

      {!loading && enriched.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-dashed border-[var(--color-border-subtle)] bg-[var(--color-black-secondary)]/50 p-10 text-center"
        >
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-graphite)]">
            <TrendingUp size={22} className="text-[var(--color-mid-gray)]" />
          </div>
          <h3 className="text-base font-medium text-[var(--color-soft-white)]">
            Nenhum investimento cadastrado
          </h3>
          <p className="mt-2 text-sm text-[var(--color-mid-gray)]">
            Adicione ações, FIIs, CDBs, criptomoedas e outros ativos.
          </p>
          <Button className="mt-5" onClick={() => setShowForm(true)}>
            <Plus size={16} />
            Adicionar investimento
          </Button>
        </motion.div>
      )}

      {!loading && enriched.length > 0 && (
        <ul className="space-y-3">
          {enriched.map((inv, i) => (
            <motion.li
              key={inv.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="rounded-xl border border-[var(--color-border)] bg-[var(--color-black-secondary)] p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-[var(--color-soft-white)]">
                    {inv.name}
                    {inv.ticker ? (
                      <span className="ml-2 text-xs text-[var(--color-mid-gray)]">{inv.ticker}</span>
                    ) : null}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--color-mid-gray)]">
                    {ASSET_TYPES.find((t) => t.value === inv.asset_type)?.label}
                    {inv.institution ? ` · ${inv.institution}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    if (confirm(`Excluir "${inv.name}"?`)) await remove(inv.id)
                  }}
                  className="rounded p-1.5 text-[var(--color-mid-gray)] hover:text-[var(--color-red-primary)]"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                <div>
                  <p className="text-[10px] uppercase text-[var(--color-mid-gray)]">Qtd</p>
                  <p className="text-sm tabular-nums text-[var(--color-soft-white)]">
                    {Number(inv.quantity).toLocaleString('pt-BR')}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase text-[var(--color-mid-gray)]">Atual</p>
                  <p className="text-sm font-semibold tabular-nums text-[var(--color-soft-white)]">
                    {formatCurrency(inv.currentValue, inv.currency)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase text-[var(--color-mid-gray)]">Rentab.</p>
                  <p
                    className={cn(
                      'text-sm font-semibold tabular-nums',
                      inv.percentReturn >= 0
                        ? 'text-[var(--color-positive)]'
                        : 'text-[var(--color-red-primary)]'
                    )}
                  >
                    {formatPercent(inv.percentReturn)}
                  </p>
                </div>
              </div>
            </motion.li>
          ))}
        </ul>
      )}

      <AnimatePresence>
        {showForm && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => !submitting && setShowForm(false)}
            />
            <motion.div
              className="relative z-10 w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-t-2xl border border-[var(--color-border)] bg-[var(--color-black-secondary)] p-5 sm:rounded-2xl"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            >
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-medium text-[var(--color-soft-white)]">
                  Novo investimento
                </h2>
                <button
                  onClick={() => !submitting && setShowForm(false)}
                  className="rounded-lg p-1.5 text-[var(--color-mid-gray)] hover:bg-[var(--color-graphite)]"
                >
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleCreate} className="space-y-3">
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nome do ativo"
                  required
                  disabled={submitting}
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={assetType}
                    onChange={(e) => setAssetType(e.target.value as InvestmentAssetType)}
                    className="h-11 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-black-secondary)] px-2 text-sm text-[var(--color-soft-white)]"
                    disabled={submitting}
                  >
                    {ASSET_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as Currency)}
                    className="h-11 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-black-secondary)] px-2 text-sm text-[var(--color-soft-white)]"
                    disabled={submitting}
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    value={ticker}
                    onChange={(e) => setTicker(e.target.value)}
                    placeholder="Ticker (opcional)"
                    disabled={submitting}
                  />
                  <Input
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    placeholder="Instituição"
                    disabled={submitting}
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <Input
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="Qtd"
                    inputMode="decimal"
                    required
                    disabled={submitting}
                  />
                  <Input
                    value={avgPrice}
                    onChange={(e) => setAvgPrice(e.target.value)}
                    placeholder="Preço médio"
                    inputMode="decimal"
                    required
                    disabled={submitting}
                  />
                  <Input
                    value={currentPrice}
                    onChange={(e) => setCurrentPrice(e.target.value)}
                    placeholder="Preço atual"
                    inputMode="decimal"
                    disabled={submitting}
                  />
                </div>
                <Input
                  type="date"
                  value={purchaseDate}
                  onChange={(e) => setPurchaseDate(e.target.value)}
                  disabled={submitting}
                />
                {formError && (
                  <p className="text-center text-sm text-[var(--color-red-primary)]">{formError}</p>
                )}
                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting ? <Loader2 size={18} className="animate-spin" /> : 'Salvar'}
                </Button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
