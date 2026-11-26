/**
 * RITCHMAN INTELLIGENCE
 * Answers questions using the user's real financial data.
 * Does not invent figures. Optional external LLM can be plugged later server-side.
 */

import { formatCurrency, calculateNetWorth, formatPercent } from '@/services/finance/calculations'
import type { Currency } from '@/types/database'

export interface IntelligenceContext {
  accounts: { name: string; current_balance: number; currency: Currency }[]
  transactions: {
    type: string
    amount: number
    currency: Currency
    description: string | null
    transaction_date: string
  }[]
  investments: {
    name: string
    quantity: number
    average_purchase_price: number
    current_unit_price: number
    currency: Currency
  }[]
  assets: { name: string; current_market_value: number; currency: Currency; asset_type: string }[]
  liabilities: { name: string; outstanding_balance: number; currency: Currency }[]
  goals: { name: string; target_amount: number; current_amount: number; status: string }[]
  companies: { name: string; estimated_value: number; ownership_percentage: number }[]
  preferredCurrency?: Currency
}

export interface IntelligenceAnswer {
  answer: string
  sources: string[]
  numericValue?: number
}

function sumBalances(ctx: IntelligenceContext): number {
  return ctx.accounts.reduce((s, a) => s + Number(a.current_balance), 0)
}

function sumInvestments(ctx: IntelligenceContext): number {
  return ctx.investments.reduce(
    (s, i) => s + Number(i.quantity) * Number(i.current_unit_price),
    0
  )
}

function sumAssets(ctx: IntelligenceContext): number {
  return ctx.assets.reduce((s, a) => s + Number(a.current_market_value), 0)
}

function sumLiabilities(ctx: IntelligenceContext): number {
  return ctx.liabilities.reduce((s, l) => s + Number(l.outstanding_balance), 0)
}

function monthExpenses(ctx: IntelligenceContext): number {
  const now = new Date()
  const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  return ctx.transactions
    .filter((t) => t.type === 'expense' && t.transaction_date.startsWith(ym))
    .reduce((s, t) => s + Number(t.amount), 0)
}

function monthIncome(ctx: IntelligenceContext): number {
  const now = new Date()
  const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  return ctx.transactions
    .filter((t) => t.type === 'income' && t.transaction_date.startsWith(ym))
    .reduce((s, t) => s + Number(t.amount), 0)
}

function yearNetWorthGrowth(ctx: IntelligenceContext): string {
  // Without historical snapshots fully loaded, explain limitation honestly
  return 'Para calcular o crescimento anual com precisão, registre snapshots de patrimônio ao longo do tempo. O valor atual está disponível abaixo.'
}

/**
 * Main entry: answer a natural language question from real data.
 */
export function answerQuestion(question: string, ctx: IntelligenceContext): IntelligenceAnswer {
  const q = question
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()

  const cur = ctx.preferredCurrency || 'BRL'
  const cash = sumBalances(ctx)
  const inv = sumInvestments(ctx)
  const assets = sumAssets(ctx)
  const debt = sumLiabilities(ctx)
  const net = calculateNetWorth(cash + inv + assets, debt)

  // Patrimônio líquido
  if (/patrimonio|net worth|quanto vale|riqueza|patrimonio liquido/.test(q)) {
    return {
      answer: `Seu patrimônio líquido atual é ${formatCurrency(net, cur)}. Composição: contas ${formatCurrency(cash, cur)}, investimentos ${formatCurrency(inv, cur)}, bens ${formatCurrency(assets, cur)}, passivos ${formatCurrency(debt, cur)}. Valores em moedas diferentes foram somados sem conversão cambial automática.`,
      sources: ['accounts', 'investments', 'assets', 'liabilities'],
      numericValue: net,
    }
  }

  // Saldo / disponível
  if (/saldo|disponivel|quanto tenho em conta|liquidez/.test(q)) {
    const lines = ctx.accounts
      .map((a) => `• ${a.name}: ${formatCurrency(Number(a.current_balance), a.currency)}`)
      .join('\n')
    return {
      answer:
        ctx.accounts.length === 0
          ? 'Você ainda não cadastrou contas. Adicione uma conta em Wallet para ver saldos.'
          : `Saldo consolidado em contas: ${formatCurrency(cash, cur)}.\n${lines}`,
      sources: ['accounts'],
      numericValue: cash,
    }
  }

  // Gastos do mês
  if (/gasto|despesa|quanto (gasto|gastei)|custo de vida|mensalmente/.test(q)) {
    const exp = monthExpenses(ctx)
    return {
      answer: `Despesas registradas neste mês: ${formatCurrency(exp, cur)}. Estimativa anual (×12): ${formatCurrency(exp * 12, cur)}. Valores baseados apenas nas movimentações lançadas.`,
      sources: ['transactions'],
      numericValue: exp,
    }
  }

  // Receitas do mês
  if (/receita|recebi|quanto entrei|renda/.test(q) && !/passiva/.test(q)) {
    const inc = monthIncome(ctx)
    return {
      answer: `Receitas registradas neste mês: ${formatCurrency(inc, cur)}.`,
      sources: ['transactions'],
      numericValue: inc,
    }
  }

  // Investimentos
  if (/investido|investimento|carteira|maior investimento/.test(q)) {
    if (ctx.investments.length === 0) {
      return {
        answer: 'Nenhum investimento cadastrado. Adicione ativos em Investimentos.',
        sources: ['investments'],
      }
    }
    const ranked = [...ctx.investments]
      .map((i) => ({
        name: i.name,
        value: Number(i.quantity) * Number(i.current_unit_price),
        currency: i.currency,
      }))
      .sort((a, b) => b.value - a.value)
    const top = ranked[0]
    return {
      answer: `Total investido (valor atual): ${formatCurrency(inv, cur)}. Maior posição: ${top.name} (${formatCurrency(top.value, top.currency)}). ${ranked.length} ativo(s) na carteira.`,
      sources: ['investments'],
      numericValue: inv,
    }
  }

  // Dividendos (search descriptions)
  if (/dividendo/.test(q)) {
    const divs = ctx.transactions.filter(
      (t) =>
        t.type === 'income' &&
        (t.description || '').toLowerCase().includes('dividendo')
    )
    const total = divs.reduce((s, t) => s + Number(t.amount), 0)
    return {
      answer:
        divs.length === 0
          ? 'Não encontrei receitas com a descrição contendo “dividendo”. Lance dividendos como receita para acompanhar.'
          : `Dividendos identificados nas receitas: ${formatCurrency(total, cur)} em ${divs.length} lançamento(s).`,
      sources: ['transactions'],
      numericValue: total,
    }
  }

  // Dólar / moeda
  if (/dolar|usd|euro|eur|libra|chf|moeda|internacional|exposicao/.test(q)) {
    const byCur: Record<string, number> = {}
    for (const a of ctx.accounts) {
      byCur[a.currency] = (byCur[a.currency] || 0) + Number(a.current_balance)
    }
    for (const i of ctx.investments) {
      const v = Number(i.quantity) * Number(i.current_unit_price)
      byCur[i.currency] = (byCur[i.currency] || 0) + v
    }
    const lines = Object.entries(byCur)
      .map(([c, v]) => `• ${c}: ${formatCurrency(v, c as Currency)}`)
      .join('\n')
    return {
      answer:
        Object.keys(byCur).length === 0
          ? 'Sem saldos ou investimentos para exibir por moeda.'
          : `Exposição por moeda (contas + investimentos, sem conversão):\n${lines}`,
      sources: ['accounts', 'investments'],
    }
  }

  // Veículos
  if (/veiculo|carro|moto|manutencao de veiculo/.test(q)) {
    const vehicles = ctx.assets.filter((a) =>
      ['vehicle', 'motorcycle'].includes(a.asset_type)
    )
    const total = vehicles.reduce((s, a) => s + Number(a.current_market_value), 0)
    const vehicleExp = ctx.transactions
      .filter((t) => {
        const d = (t.description || '').toLowerCase()
        return t.type === 'expense' && /carro|veiculo|combust|uber|ipva|seguro auto/.test(d)
      })
      .reduce((s, t) => s + Number(t.amount), 0)
    return {
      answer: `${vehicles.length} veículo(s) cadastrado(s), valor de mercado ${formatCurrency(total, cur)}. Despesas com palavras-chave de veículos (histórico carregado): ${formatCurrency(vehicleExp, cur)}.`,
      sources: ['assets', 'transactions'],
      numericValue: total,
    }
  }

  // Metas
  if (/meta|objetivo|quanto falta|atingir/.test(q)) {
    if (ctx.goals.length === 0) {
      return { answer: 'Nenhuma meta cadastrada. Crie metas em /goals.', sources: ['goals'] }
    }
    const lines = ctx.goals
      .map((g) => {
        const pct =
          Number(g.target_amount) > 0
            ? Math.round((Number(g.current_amount) / Number(g.target_amount)) * 100)
            : 0
        return `• ${g.name}: ${formatCurrency(Number(g.current_amount), cur)} / ${formatCurrency(Number(g.target_amount), cur)} (${pct}%) — ${g.status}`
      })
      .join('\n')
    return { answer: `Metas:\n${lines}`, sources: ['goals'] }
  }

  // Empresas
  if (/empresa|societ|cnpj|participacao/.test(q)) {
    if (ctx.companies.length === 0) {
      return { answer: 'Nenhuma empresa cadastrada.', sources: ['companies'] }
    }
    const lines = ctx.companies
      .map(
        (c) =>
          `• ${c.name}: ${c.ownership_percentage}% · ${formatCurrency(Number(c.estimated_value), cur)}`
      )
      .join('\n')
    return { answer: `Participações:\n${lines}`, sources: ['companies'] }
  }

  // Crescimento no ano
  if (/cresceu|crescimento|este ano|evolucao/.test(q)) {
    return {
      answer: `${yearNetWorthGrowth(ctx)} Patrimônio líquido atual: ${formatCurrency(net, cur)}.`,
      sources: ['accounts', 'investments', 'assets', 'liabilities'],
      numericValue: net,
    }
  }

  // Percentual investido
  if (/quanto.*investido|percentual investido|alocacao/.test(q)) {
    const totalAssets = cash + inv + assets
    const pct = totalAssets > 0 ? (inv / totalAssets) * 100 : 0
    return {
      answer: `${formatPercent(pct)} do total de ativos está em investimentos financeiros (${formatCurrency(inv, cur)} de ${formatCurrency(totalAssets, cur)}).`,
      sources: ['accounts', 'investments', 'assets'],
      numericValue: pct,
    }
  }

  // Default help
  return {
    answer:
      'Posso responder com base nos seus dados reais sobre: patrimônio líquido, saldo em contas, despesas e receitas do mês, investimentos, dividendos lançados, exposição por moeda, veículos, metas e empresas. Faça uma pergunta objetiva — não invento números que não estejam cadastrados.',
    sources: [],
  }
}
