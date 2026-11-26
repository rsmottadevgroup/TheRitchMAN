/**
 * THE RITCHMAN — Voice Command Parser (PT-BR)
 * Uses Web Speech API. Parses natural language into structured actions.
 */

export type VoiceActionType =
  | 'create_expense'
  | 'create_income'
  | 'create_transfer'
  | 'create_account'
  | 'query_balance'
  | 'query_net_worth'
  | 'unknown'

export interface VoiceAction {
  type: VoiceActionType
  amount?: number
  description?: string
  companyName?: string
  accountName?: string
  categoryHint?: string
  raw: string
  confidence: 'high' | 'medium' | 'low'
}

/** Parse Brazilian number spoken forms: "mil e quinhentos", "2 mil", "150,50" */
export function parseAmount(text: string): number | undefined {
  const normalized = text
    .toLowerCase()
    .replace(/\./g, '')
    .replace(/,/g, '.')
    .replace(/\s+/g, ' ')
    .trim()

  // Direct number: 1500, 1500.50, 1.500,50 already normalized
  const direct = normalized.match(/(\d+(?:\.\d+)?)\s*(?:reais?|r\$|brl)?/)
  if (direct) {
    const n = parseFloat(direct[1])
    if (!isNaN(n) && n > 0) return n
  }

  // "X mil"
  const mil = normalized.match(/(\d+(?:\.\d+)?)\s*mil/)
  if (mil) {
    const n = parseFloat(mil[1]) * 1000
    if (!isNaN(n)) return n
  }

  // Simple word numbers
  const words: Record<string, number> = {
    cem: 100,
    cento: 100,
    duzentos: 200,
    trezentos: 300,
    quatrocentos: 400,
    quinhentos: 500,
    seiscentos: 600,
    setecentos: 700,
    oitocentos: 800,
    novecentos: 900,
    mil: 1000,
  }
  for (const [w, v] of Object.entries(words)) {
    if (normalized.includes(w)) return v
  }

  return undefined
}

export function parseVoiceCommand(transcript: string): VoiceAction {
  const raw = transcript.trim()
  const t = raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // remove accents for matching
    .replace(/\s+/g, ' ')

  const amount = parseAmount(t)

  // Company: "na minha empresa X", "empresa X", "para a empresa X"
  const companyMatch =
    t.match(/(?:na|para|da|de)\s+(?:minha\s+)?empresa\s+(.+?)(?:\s*$|\s+de\s|\s+no\s|\s+com\s)/) ||
    t.match(/empresa\s+([a-z0-9\s]+?)(?:\s*$)/)
  const companyName = companyMatch?.[1]?.trim()

  // Description extraction helpers
  const afterAmount = amount
    ? t.replace(
        new RegExp(
          `.*?${String(amount).replace('.', '[,.]')}(?:\\s*(?:reais?|r\\$))?`,
          'i'
        ),
        ''
      )
    : t

  // --- Expense ---
  if (
    /\b(gastei|gasto|despesa|paguei|pagamento|comprei|compra|saida)\b/.test(t) ||
    /\b(registrar|salvar|lancar|criar)\b.*\b(gasto|despesa|saida)\b/.test(t)
  ) {
    let description = afterAmount
      .replace(/\b(gastei|gasto|despesa|paguei|pagamento|comprei|compra|saida|com|de|em|no|na|os|as|um|uma)\b/g, ' ')
      .replace(/\b(salvar|nova|movimentacao|registrar|lancar|criar)\b/g, ' ')
      .replace(/\bempresa\s+.*/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()

    // "gastos na minha empresa Y" style
    if (!description && companyName) description = `Despesa empresa ${companyName}`
    if (!description) description = 'Despesa (voz)'

    return {
      type: 'create_expense',
      amount,
      description,
      companyName: companyName || undefined,
      raw,
      confidence: amount ? 'high' : 'medium',
    }
  }

  // --- Income ---
  if (
    /\b(recebi|receita|ganhei|entrada|credito|salario|pro[- ]?labore|dividendo)\b/.test(t) ||
    /\b(salvar|registrar|lancar)\b.*\b(receita|entrada)\b/.test(t)
  ) {
    let description = afterAmount
      .replace(/\b(recebi|receita|ganhei|entrada|credito|salario|salvar|nova|movimentacao|registrar)\b/g, ' ')
      .replace(/\s+/g, ' ')
      .trim() || 'Receita (voz)'

    return {
      type: 'create_income',
      amount,
      description,
      companyName: companyName || undefined,
      raw,
      confidence: amount ? 'high' : 'medium',
    }
  }

  // --- Transfer ---
  if (/\b(transferi|transferencia|transferir)\b/.test(t)) {
    return {
      type: 'create_transfer',
      amount,
      description: 'Transferência (voz)',
      raw,
      confidence: amount ? 'medium' : 'low',
    }
  }

  // --- Account ---
  if (/\b(nova conta|criar conta|adicionar conta)\b/.test(t)) {
    const nameMatch = t.match(/conta\s+(?:chamada\s+|nome\s+)?(.+)$/)
    return {
      type: 'create_account',
      accountName: nameMatch?.[1]?.trim() || 'Conta (voz)',
      raw,
      confidence: 'medium',
    }
  }

  // --- Queries ---
  if (/\b(saldo|quanto (tenho|há|ha)|disponivel)\b/.test(t)) {
    return { type: 'query_balance', raw, confidence: 'high' }
  }
  if (/\b(patrimonio|net worth|quanto vale)\b/.test(t)) {
    return { type: 'query_net_worth', raw, confidence: 'high' }
  }

  // Generic "salvar movimentação de X reais..."
  if (/\b(movimentacao|lancamento|transacao)\b/.test(t) && amount) {
    const isExpense = /\b(gasto|despesa|saida|pago)\b/.test(t)
    return {
      type: isExpense ? 'create_expense' : 'create_income',
      amount,
      description: companyName ? `Movimentação empresa ${companyName}` : 'Movimentação (voz)',
      companyName: companyName || undefined,
      raw,
      confidence: 'medium',
    }
  }

  return { type: 'unknown', raw, confidence: 'low' }
}

export function isSpeechRecognitionSupported(): boolean {
  return typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition)
}

declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition
    webkitSpeechRecognition: typeof SpeechRecognition
  }
}
