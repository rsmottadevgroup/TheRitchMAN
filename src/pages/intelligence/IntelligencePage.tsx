import { useCallback, useState } from 'react'
import { motion } from 'framer-motion'
import { Sparkles, Send, Loader2 } from 'lucide-react'
import { useAccounts } from '@/hooks/useAccounts'
import { useTransactions } from '@/hooks/useTransactions'
import { useInvestments } from '@/hooks/useInvestments'
import { useAssets } from '@/hooks/useAssets'
import { useLiabilities } from '@/hooks/useLiabilities'
import { useGoals } from '@/hooks/useGoals'
import { useCompanies } from '@/hooks/useCompanies'
import {
  answerQuestion,
  type IntelligenceAnswer,
} from '@/services/ai/ritchmanIntelligence'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { cn } from '@/utils/cn'

const SUGGESTIONS = [
  'Quanto vale meu patrimônio atualmente?',
  'Quanto gasto mensalmente?',
  'Qual é meu maior investimento?',
  'Quanto tenho em cada moeda?',
  'Quanto recebi de dividendos?',
  'Como estão minhas metas?',
]

interface Message {
  role: 'user' | 'assistant'
  text: string
  sources?: string[]
}

export function IntelligencePage() {
  const { accounts } = useAccounts()
  const { transactions } = useTransactions({ limit: 200 })
  const { investments } = useInvestments()
  const { assets } = useAssets()
  const { liabilities } = useLiabilities()
  const { goals } = useGoals()
  const { companies } = useCompanies()

  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      text: 'RITCHMAN INTELLIGENCE. Faço análises apenas com os dados que você cadastrou — sem inventar números ou recomendar investimentos como garantia.',
    },
  ])
  const [busy, setBusy] = useState(false)

  const ask = useCallback(
    (question: string) => {
      if (!question.trim()) return
      setBusy(true)
      setMessages((prev) => [...prev, { role: 'user', text: question.trim() }])
      setInput('')

      // Synchronous local engine (no external key required)
      const result: IntelligenceAnswer = answerQuestion(question, {
        accounts: accounts.map((a) => ({
          name: a.name,
          current_balance: Number(a.current_balance),
          currency: a.currency,
        })),
        transactions: transactions.map((t) => ({
          type: t.type,
          amount: Number(t.amount),
          currency: t.currency,
          description: t.description,
          transaction_date: t.transaction_date,
        })),
        investments: investments.map((i) => ({
          name: i.name,
          quantity: Number(i.quantity),
          average_purchase_price: Number(i.average_purchase_price),
          current_unit_price: Number(i.current_unit_price),
          currency: i.currency,
        })),
        assets: assets.map((a) => ({
          name: a.name,
          current_market_value: Number(a.current_market_value),
          currency: a.currency,
          asset_type: a.asset_type,
        })),
        liabilities: liabilities.map((l) => ({
          name: l.name,
          outstanding_balance: Number(l.outstanding_balance),
          currency: l.currency,
        })),
        goals: goals.map((g) => ({
          name: g.name,
          target_amount: Number(g.target_amount),
          current_amount: Number(g.current_amount),
          status: g.status,
        })),
        companies: companies.map((c) => ({
          name: c.name,
          estimated_value: Number(c.estimated_value),
          ownership_percentage: Number(c.ownership_percentage),
        })),
      })

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: result.answer,
          sources: result.sources,
        },
      ])
      setBusy(false)
    },
    [accounts, transactions, investments, assets, liabilities, goals, companies]
  )

  return (
    <div className="flex min-h-[70dvh] flex-col space-y-4 pt-2">
      <header>
        <div className="flex items-center gap-2">
          <Sparkles size={20} className="text-[var(--color-red-primary)]" />
          <h1 className="text-2xl font-semibold text-[var(--color-soft-white)]">
            Intelligence
          </h1>
        </div>
        <p className="mt-1 text-sm text-[var(--color-mid-gray)]">
          Assistente privado · dados reais · sem alucinações financeiras
        </p>
      </header>

      <div className="flex flex-1 flex-col gap-3 overflow-y-auto rounded-2xl border border-[var(--color-border)] bg-[var(--color-black-secondary)]/50 p-4">
        {messages.map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              'max-w-[95%] rounded-xl px-3 py-2.5 text-sm whitespace-pre-wrap',
              m.role === 'user'
                ? 'ml-auto bg-[var(--color-red-primary)]/20 text-[var(--color-soft-white)]'
                : 'bg-[var(--color-graphite)] text-[var(--color-light-gray)]'
            )}
          >
            {m.text}
            {m.sources && m.sources.length > 0 && (
              <p className="mt-2 text-[10px] uppercase tracking-wide text-[var(--color-mid-gray)]">
                Fontes: {m.sources.join(', ')}
              </p>
            )}
          </motion.div>
        ))}
        {busy && (
          <div className="flex items-center gap-2 text-sm text-[var(--color-mid-gray)]">
            <Loader2 size={14} className="animate-spin" /> Analisando…
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => ask(s)}
            className="rounded-full border border-[var(--color-border)] bg-[var(--color-graphite)] px-3 py-1 text-[11px] text-[var(--color-light-gray)] hover:border-[var(--color-red-primary)]/40"
          >
            {s}
          </button>
        ))}
      </div>

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          ask(input)
        }}
      >
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Pergunte sobre seu patrimônio…"
          disabled={busy}
        />
        <Button type="submit" size="icon" disabled={busy || !input.trim()}>
          <Send size={18} />
        </Button>
      </form>
    </div>
  )
}
