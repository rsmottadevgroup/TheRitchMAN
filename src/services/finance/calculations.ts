/**
 * THE RITCHMAN — Centralized Financial Calculations
 * All monetary operations must use these helpers to guarantee consistency.
 */

import type { Currency } from '@/types/database'

/** Net Worth formula: Total Assets - Total Liabilities */
export function calculateNetWorth(totalAssets: number, totalLiabilities: number): number {
  return roundMoney(totalAssets - totalLiabilities)
}

/** Absolute return */
export function calculateAbsoluteReturn(currentValue: number, investedValue: number): number {
  return roundMoney(currentValue - investedValue)
}

/** Percentage return */
export function calculatePercentageReturn(currentValue: number, investedValue: number): number {
  if (investedValue === 0) return 0
  return roundMoney(((currentValue - investedValue) / investedValue) * 100)
}

/** Investment current total value */
export function calculateInvestmentValue(quantity: number, unitPrice: number): number {
  return roundMoney(quantity * unitPrice)
}

/** Progress toward a goal (0–100) */
export function calculateGoalProgress(current: number, target: number): number {
  if (target <= 0) return 0
  return Math.min(100, Math.round((current / target) * 100))
}

/**
 * Round to 4 decimal places for storage precision.
 * Display should use formatCurrency which respects locale.
 */
export function roundMoney(value: number, decimals = 4): number {
  const factor = Math.pow(10, decimals)
  return Math.round((value + Number.EPSILON) * factor) / factor
}

/**
 * Format monetary value for display.
 * Uses Intl for proper locale and currency symbol.
 */
export function formatCurrency(
  value: number,
  currency: Currency = 'BRL',
  options?: { compact?: boolean; minimumFractionDigits?: number }
): string {
  const { compact = false, minimumFractionDigits = 2 } = options ?? {}

  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency,
    notation: compact ? 'compact' : 'standard',
    minimumFractionDigits: compact ? 0 : minimumFractionDigits,
    maximumFractionDigits: compact ? 1 : minimumFractionDigits,
  }).format(value)
}

/**
 * Format percentage for display.
 */
export function formatPercent(value: number, decimals = 2): string {
  const sign = value > 0 ? '+' : ''
  return `${sign}${value.toFixed(decimals)}%`
}

/**
 * Convert amount between currencies using a provided rate.
 * rate = how many units of targetCurrency equal 1 unit of baseCurrency
 */
export function convertCurrency(
  amount: number,
  rate: number
): number {
  return roundMoney(amount * rate)
}

/**
 * Sum values safely (avoids floating point drift).
 */
export function sumMoney(values: number[]): number {
  return roundMoney(values.reduce((acc, v) => acc + v, 0))
}
