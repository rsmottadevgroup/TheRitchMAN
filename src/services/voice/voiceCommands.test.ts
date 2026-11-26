import { describe, it, expect } from 'vitest'
import { parseAmount, parseVoiceCommand } from './voiceCommands'

describe('parseAmount', () => {
  it('parses plain numbers', () => {
    expect(parseAmount('gastei 150 reais')).toBe(150)
    expect(parseAmount('250,50')).toBe(250.5)
  })

  it('parses mil', () => {
    expect(parseAmount('2 mil')).toBe(2000)
  })
})

describe('parseVoiceCommand', () => {
  it('detects expense', () => {
    const a = parseVoiceCommand('gastei 150 reais com almoço')
    expect(a.type).toBe('create_expense')
    expect(a.amount).toBe(150)
  })

  it('detects income', () => {
    const a = parseVoiceCommand('recebi 5000 de salário')
    expect(a.type).toBe('create_income')
    expect(a.amount).toBe(5000)
  })

  it('detects company expense', () => {
    const a = parseVoiceCommand('gastei 2000 na minha empresa Alpha')
    expect(a.type).toBe('create_expense')
    expect(a.amount).toBe(2000)
    expect(a.companyName?.toLowerCase()).toContain('alpha')
  })

  it('detects balance query', () => {
    const a = parseVoiceCommand('qual meu saldo')
    expect(a.type).toBe('query_balance')
  })

  it('returns unknown for gibberish', () => {
    const a = parseVoiceCommand('olá como vai o tempo')
    expect(a.type).toBe('unknown')
  })
})
