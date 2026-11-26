import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Loader2, Activity } from 'lucide-react'
import { useTransactions } from '@/hooks/useTransactions'
import { useAssets } from '@/hooks/useAssets'
import { formatCurrency } from '@/services/finance/calculations'

/** Lifestyle Tracker — consolidates living costs from expenses + asset maintenance hints */
export function LifestylePage() {
  const now = new Date()
  const from = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`
  const { transactions, loading } = useTransactions({ type: 'expense', fromDate: from, limit: 200 })
  const { assets } = useAssets()

  const { monthly, byHint, annualEstimate } = useMemo(() => {
    let monthly = 0
    const hints: Record<string, number> = {
      Veículos: 0,
      Moradia: 0,
      Viagens: 0,
      Lazer: 0,
      Outros: 0,
    }

    for (const t of transactions) {
      const amt = Number(t.amount)
      monthly += amt
      const d = (t.description || '').toLowerCase()
      if (/carro|veiculo|combust|uber|estacion|ipva|seguro auto/.test(d)) hints['Veículos'] += amt
      else if (/aluguel|condominio|iptu|moradia|casa|apt/.test(d)) hints['Moradia'] += amt
      else if (/viagem|hotel|passagem|airbnb|turismo/.test(d)) hints['Viagens'] += amt
      else if (/lazer|restaurante|cinema|show|bar/.test(d)) hints['Lazer'] += amt
      else hints['Outros'] += amt
    }

    return {
      monthly,
      byHint: hints,
      annualEstimate: monthly * 12,
    }
  }, [transactions])

  const vehicleCount = assets.filter((a) => a.asset_type === 'vehicle' || a.asset_type === 'motorcycle').length
  const propertyCount = assets.filter((a) => a.asset_type === 'real_estate' || a.asset_type === 'land').length

  return (
    <div className="space-y-6 pt-2">
      <header>
        <h1 className="text-2xl font-semibold text-[var(--color-soft-white)]">Lifestyle</h1>
        <p className="mt-1 text-sm text-[var(--color-mid-gray)]">
          Custo de vida — mês atual (despesas)
        </p>
      </header>

      {loading && (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--color-red-primary)]" />
        </div>
      )}

      {!loading && (
        <>
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-2 gap-3"
          >
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-graphite)] p-4">
              <p className="text-[10px] uppercase text-[var(--color-mid-gray)]">Custo mensal</p>
              <p className="mt-1 text-xl font-semibold tabular-nums text-[var(--color-soft-white)]">
                {formatCurrency(monthly)}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-graphite)] p-4">
              <p className="text-[10px] uppercase text-[var(--color-mid-gray)]">Estimativa anual</p>
              <p className="mt-1 text-xl font-semibold tabular-nums text-[var(--color-soft-white)]">
                {formatCurrency(annualEstimate)}
              </p>
            </div>
          </motion.section>

          <section className="space-y-2">
            <h2 className="text-sm font-medium uppercase tracking-wider text-[var(--color-mid-gray)]">
              Por categoria (heurística)
            </h2>
            {Object.entries(byHint).map(([k, v]) =>
              v > 0 ? (
                <div
                  key={k}
                  className="flex justify-between rounded-lg border border-[var(--color-border)] bg-[var(--color-black-secondary)] px-3 py-2.5"
                >
                  <span className="text-sm text-[var(--color-soft-white)]">{k}</span>
                  <span className="text-sm tabular-nums text-[var(--color-soft-white)]">
                    {formatCurrency(v)}
                  </span>
                </div>
              ) : null
            )}
            {monthly === 0 && (
              <div className="rounded-2xl border border-dashed border-[var(--color-border-subtle)] p-8 text-center">
                <Activity className="mx-auto mb-3 text-[var(--color-mid-gray)]" size={28} />
                <p className="text-sm text-[var(--color-mid-gray)]">
                  Sem despesas neste mês. Lance movimentações para ver o custo de vida.
                </p>
              </div>
            )}
          </section>

          <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-black-secondary)] p-4 text-sm text-[var(--color-mid-gray)]">
            <p>
              Patrimônio vinculado: {propertyCount} imóvel(is), {vehicleCount} veículo(s).
            </p>
            <p className="mt-1 text-xs">
              Classificação automática por palavras-chave na descrição. Categorias oficiais aprimoram a precisão.
            </p>
          </section>
        </>
      )}
    </div>
  )
}
