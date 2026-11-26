import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { FileBarChart, Download, Loader2 } from 'lucide-react'
import { useAccounts } from '@/hooks/useAccounts'
import { useTransactions } from '@/hooks/useTransactions'
import { useInvestments } from '@/hooks/useInvestments'
import { useAssets } from '@/hooks/useAssets'
import { useLiabilities } from '@/hooks/useLiabilities'
import {
  formatCurrency,
  calculateNetWorth,
  calculatePercentageReturn,
} from '@/services/finance/calculations'
import { Button } from '@/components/ui/Button'
import type { Currency } from '@/types/database'

export function ReportsPage() {
  const { accounts, loading: aLoad } = useAccounts()
  const { transactions, loading: tLoad } = useTransactions({ limit: 500 })
  const { investments, totalCurrent: invTotal, totalInvested, loading: iLoad } =
    useInvestments()
  const { assets, totalValue: assetsTotal, loading: asLoad } = useAssets()
  const { liabilities, total: debtTotal, loading: dLoad } = useLiabilities()

  const [period, setPeriod] = useState<'30' | '90' | '365' | 'all'>('30')

  const loading = aLoad || tLoad || iLoad || asLoad || dLoad

  const filteredTx = useMemo(() => {
    if (period === 'all') return transactions
    const days = Number(period)
    const from = new Date()
    from.setDate(from.getDate() - days)
    const fromStr = from.toISOString().slice(0, 10)
    return transactions.filter((t) => t.transaction_date >= fromStr)
  }, [transactions, period])

  const income = filteredTx
    .filter((t) => t.type === 'income')
    .reduce((s, t) => s + Number(t.amount), 0)
  const expense = filteredTx
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + Number(t.amount), 0)

  const cash = accounts.reduce((s, a) => s + Number(a.current_balance), 0)
  const net = calculateNetWorth(cash + invTotal + assetsTotal, debtTotal)
  const invPct = calculatePercentageReturn(invTotal, totalInvested)

  function exportCsv() {
    const rows: string[][] = [
      ['Relatório THE RITCHMAN'],
      ['Gerado em', new Date().toISOString()],
      [],
      ['Patrimônio líquido', String(net)],
      ['Contas (disponível)', String(cash)],
      ['Investimentos (atual)', String(invTotal)],
      ['Bens', String(assetsTotal)],
      ['Passivos', String(debtTotal)],
      [],
      ['Receitas (período)', String(income)],
      ['Despesas (período)', String(expense)],
      ['Fluxo', String(income - expense)],
      [],
      ['--- Movimentações ---'],
      ['Data', 'Tipo', 'Descrição', 'Valor', 'Moeda'],
      ...filteredTx.map((t) => [
        t.transaction_date,
        t.type,
        (t.description || '').replace(/,/g, ' '),
        String(t.amount),
        t.currency,
      ]),
    ]
    const csv = rows.map((r) => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ritchman-relatorio-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6 pt-2">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--color-soft-white)]">Relatórios</h1>
          <p className="mt-1 text-sm text-[var(--color-mid-gray)]">
            Consolidado a partir dos dados reais
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={exportCsv} disabled={loading}>
          <Download size={16} />
          CSV
        </Button>
      </header>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ['30', '30 dias'],
            ['90', '90 dias'],
            ['365', '12 meses'],
            ['all', 'Tudo'],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setPeriod(k)}
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              period === k
                ? 'bg-[var(--color-red-primary)] text-white'
                : 'bg-[var(--color-graphite)] text-[var(--color-mid-gray)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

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
            className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-graphite)] p-5"
          >
            <div className="flex items-center gap-2 text-[var(--color-mid-gray)]">
              <FileBarChart size={16} />
              <span className="text-xs uppercase tracking-wider">Patrimônio líquido</span>
            </div>
            <p className="mt-2 text-3xl font-semibold tabular-nums text-[var(--color-soft-white)]">
              {formatCurrency(net)}
            </p>
          </motion.section>

          <div className="grid grid-cols-2 gap-3">
            <Stat label="Contas" value={formatCurrency(cash)} />
            <Stat label="Investimentos" value={formatCurrency(invTotal)} sub={formatPercentSafe(invPct)} />
            <Stat label="Bens" value={formatCurrency(assetsTotal)} />
            <Stat label="Passivos" value={formatCurrency(debtTotal)} negative />
            <Stat label="Receitas (período)" value={formatCurrency(income)} positive />
            <Stat label="Despesas (período)" value={formatCurrency(expense)} negative />
          </div>

          <section className="space-y-2">
            <h2 className="text-sm font-medium uppercase tracking-wider text-[var(--color-mid-gray)]">
              Contas
            </h2>
            {accounts.map((a) => (
              <div
                key={a.id}
                className="flex justify-between rounded-lg border border-[var(--color-border)] bg-[var(--color-black-secondary)] px-3 py-2 text-sm"
              >
                <span className="text-[var(--color-soft-white)]">{a.name}</span>
                <span className="tabular-nums text-[var(--color-soft-white)]">
                  {formatCurrency(Number(a.current_balance), a.currency as Currency)}
                </span>
              </div>
            ))}
            {accounts.length === 0 && (
              <p className="text-sm text-[var(--color-mid-gray)]">Sem contas</p>
            )}
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-medium uppercase tracking-wider text-[var(--color-mid-gray)]">
              Top investimentos
            </h2>
            {investments.slice(0, 5).map((i) => {
              const v = Number(i.quantity) * Number(i.current_unit_price)
              return (
                <div
                  key={i.id}
                  className="flex justify-between rounded-lg border border-[var(--color-border)] bg-[var(--color-black-secondary)] px-3 py-2 text-sm"
                >
                  <span className="text-[var(--color-soft-white)]">{i.name}</span>
                  <span className="tabular-nums text-[var(--color-soft-white)]">
                    {formatCurrency(v, i.currency)}
                  </span>
                </div>
              )
            })}
            {investments.length === 0 && (
              <p className="text-sm text-[var(--color-mid-gray)]">Sem investimentos</p>
            )}
          </section>

          <p className="text-[11px] text-[var(--color-mid-gray)]">
            Exportação CSV disponível. PDF pode ser gerado no navegador via impressão ou biblioteca
            dedicada em etapa futura. Multi-moeda sem conversão automática.
          </p>
        </>
      )}
    </div>
  )
}

function formatPercentSafe(n: number) {
  if (!isFinite(n)) return undefined
  const sign = n > 0 ? '+' : ''
  return `${sign}${n.toFixed(1)}%`
}

function Stat({
  label,
  value,
  sub,
  positive,
  negative,
}: {
  label: string
  value: string
  sub?: string
  positive?: boolean
  negative?: boolean
}) {
  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-black-secondary)] p-4">
      <p className="text-[10px] uppercase tracking-wider text-[var(--color-mid-gray)]">{label}</p>
      <p
        className={`mt-1 text-lg font-semibold tabular-nums ${
          positive
            ? 'text-[var(--color-positive)]'
            : negative
              ? 'text-[var(--color-red-primary)]'
              : 'text-[var(--color-soft-white)]'
        }`}
      >
        {value}
      </p>
      {sub && <p className="text-xs text-[var(--color-mid-gray)]">{sub}</p>}
    </div>
  )
}
