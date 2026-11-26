import { describe, it, expect } from 'vitest'
import { answerQuestion, type IntelligenceContext } from './ritchmanIntelligence'

const emptyCtx: IntelligenceContext = {
  accounts: [],
  transactions: [],
  investments: [],
  assets: [],
  liabilities: [],
  goals: [],
  companies: [],
}

const sampleCtx: IntelligenceContext = {
  accounts: [{ name: 'Principal', current_balance: 50000, currency: 'BRL' }],
  transactions: [
    {
      type: 'expense',
      amount: 1000,
      currency: 'BRL',
      description: 'Aluguel',
      transaction_date: new Date().toISOString().slice(0, 10),
    },
  ],
  investments: [
    {
      name: 'PETR4',
      quantity: 100,
      average_purchase_price: 30,
      current_unit_price: 36,
      currency: 'BRL',
    },
  ],
  assets: [],
  liabilities: [{ name: 'Financiamento', outstanding_balance: 10000, currency: 'BRL' }],
  goals: [],
  companies: [],
}

describe('RITCHMAN INTELLIGENCE', () => {
  it('does not invent data when empty', () => {
    const r = answerQuestion('quanto vale meu patrimônio', emptyCtx)
    expect(r.numericValue).toBe(0)
    expect(r.answer.toLowerCase()).toContain('patrimônio')
  })

  it('computes net worth from real data', () => {
    const r = answerQuestion('qual meu patrimônio líquido', sampleCtx)
    // 50000 + 3600 - 10000 = 43600
    expect(r.numericValue).toBe(43600)
  })

  it('reports account balance', () => {
    const r = answerQuestion('qual meu saldo', sampleCtx)
    expect(r.numericValue).toBe(50000)
  })

  it('identifies largest investment', () => {
    const r = answerQuestion('qual é meu maior investimento', sampleCtx)
    expect(r.answer).toContain('PETR4')
  })
})
