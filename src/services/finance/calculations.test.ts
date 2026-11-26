import { describe, it, expect } from 'vitest'
import {
  calculateNetWorth,
  calculateAbsoluteReturn,
  calculatePercentageReturn,
  calculateInvestmentValue,
  calculateGoalProgress,
  roundMoney,
  sumMoney,
  convertCurrency,
} from './calculations'

describe('financial calculations', () => {
  it('calculates net worth', () => {
    expect(calculateNetWorth(1_000_000, 250_000)).toBe(750_000)
    expect(calculateNetWorth(100, 100)).toBe(0)
  })

  it('calculates returns', () => {
    expect(calculateAbsoluteReturn(120, 100)).toBe(20)
    expect(calculatePercentageReturn(120, 100)).toBe(20)
    expect(calculatePercentageReturn(100, 0)).toBe(0)
  })

  it('calculates investment value', () => {
    expect(calculateInvestmentValue(10, 25.5)).toBe(255)
  })

  it('calculates goal progress capped at 100', () => {
    expect(calculateGoalProgress(50, 100)).toBe(50)
    expect(calculateGoalProgress(150, 100)).toBe(100)
    expect(calculateGoalProgress(10, 0)).toBe(0)
  })

  it('rounds money safely', () => {
    expect(roundMoney(0.1 + 0.2)).toBe(0.3)
  })

  it('sums money values', () => {
    expect(sumMoney([10.1, 20.2, 30.3])).toBe(60.6)
  })

  it('converts currency with rate', () => {
    expect(convertCurrency(100, 5.5)).toBe(550)
  })
})
