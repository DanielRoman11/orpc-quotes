import { Temporal } from '@js-temporal/polyfill'
import BigNumber from 'bignumber.js'

export const EXCHANGE_RATES_TO_COP: Record<string, number> = { USD: 4000, EUR: 4500, COP: 1 }
export const PRIORITY_THRESHOLDS = { HIGH: 10_000_000, MEDIUM: 5_000_000 }
export const QUOTE_DEFAULTS = {
  EXPIRE_DAYS: 15,
  PAGINATION_PAGE: 1,
  PAGINATION_LIMIT: 10,
  COMPANY_ID: 1,
}

export type QuotePriorityDb = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT' | 'CRITICAL'
export type QuoteCurrencyDb = 'COP' | 'USD' | 'EUR'
export type QuoteStatusDb =
  | 'DRAFT'
  | 'UNDER_REVIEW'
  | 'SENT'
  | 'VIEWED'
  | 'IN_NEGOTIATION'
  | 'APPROVED'
  | 'REJECTED'
  | 'EXPIRED'
  | 'CANCELLED'
export type QuoteCalculationTypeDb = 'PERCENTAGE' | 'FIXED'
export type QuoteAdjustmentTypeDb = 'DISCOUNT' | 'SURCHARGE'
export type QuoteAttachmentTypeDb = 'INVOICE' | 'CALCULATION' | 'QUOTE_ARTIFACT' | 'METADATA'

// The gRPC loader is configured with `enums: String`, so proto enum fields
// arrive as name strings (e.g. "LOW", "QUOTE_PRIORITY_UNSPECIFIED")
export function protoPriorityToString(p?: string): QuotePriorityDb {
  const map: Record<string, QuotePriorityDb> = {
    LOW: 'LOW',
    MEDIUM: 'MEDIUM',
    HIGH: 'HIGH',
    URGENT: 'URGENT',
    CRITICAL: 'CRITICAL',
  }
  return map[p ?? ''] ?? 'MEDIUM'
}

export function protoCurrencyToString(c?: string): QuoteCurrencyDb {
  const map: Record<string, QuoteCurrencyDb> = { COP: 'COP', USD: 'USD', EUR: 'EUR' }
  return map[c ?? ''] ?? 'COP'
}

export function protoStatusToString(s?: string): QuoteStatusDb {
  const map: Record<string, QuoteStatusDb> = {
    DRAFT: 'DRAFT',
    UNDER_REVIEW: 'UNDER_REVIEW',
    SENT: 'SENT',
    VIEWED: 'VIEWED',
    IN_NEGOTIATION: 'IN_NEGOTIATION',
    APPROVED: 'APPROVED',
    REJECTED: 'REJECTED',
    EXPIRED: 'EXPIRED',
    CANCELLED: 'CANCELLED',
  }
  return map[s ?? ''] ?? 'DRAFT'
}

export function protoCalculationTypeToString(c?: string): QuoteCalculationTypeDb {
  const map: Record<string, QuoteCalculationTypeDb> = { PERCENTAGE: 'PERCENTAGE', FIXED: 'FIXED' }
  return map[c ?? ''] ?? 'PERCENTAGE'
}

export function protoAdjustmentTypeToString(t?: string): QuoteAdjustmentTypeDb {
  const map: Record<string, QuoteAdjustmentTypeDb> = {
    DISCOUNT: 'DISCOUNT',
    SURCHARGE: 'SURCHARGE',
  }
  return map[t ?? ''] ?? 'DISCOUNT'
}

export function protoAttachmentTypeToString(t?: string): QuoteAttachmentTypeDb {
  const map: Record<string, QuoteAttachmentTypeDb> = {
    INVOICE: 'INVOICE',
    CALCULATION: 'CALCULATION',
    QUOTE_ARTIFACT: 'QUOTE_ARTIFACT',
    METADATA: 'METADATA',
  }
  return map[t ?? ''] ?? 'INVOICE'
}

export async function to<T>(promise: Promise<T>): Promise<[T, null] | [null, Error]> {
  try {
    const r = await promise
    return [r, null]
  } catch (e) {
    return [null, e as Error]
  }
}

export function formatDateString(date: Date | string | null | undefined): string | undefined {
  if (!date) return undefined
  const iso = typeof date === 'string' ? date : date.toISOString()
  return Temporal.Instant.from(iso).toZonedDateTimeISO('UTC').toPlainDate().toString()
}

export function addDaysToDate(days: number): Date {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d
}

export function toOptionalNumber(val: string | number | null | undefined): number | undefined {
  if (val === null || val === undefined) return undefined
  if (typeof val === 'string') return Number(val)
  return val
}

export function calculateTotalPrice(
  items: { quantity: number; price?: string | number | null }[],
): number {
  if (!items.length) return 0
  const subtotal = items.reduce((sum, item) => {
    const itemPrice =
      item.price != null && item.price !== ''
        ? new BigNumber(item.price.toString())
        : new BigNumber(0)
    return sum.plus(itemPrice.multipliedBy(item.quantity))
  }, new BigNumber(0))
  return subtotal.toNumber()
}

export function calculatePriority(totalPrice: number, existing?: string): QuotePriorityDb {
  const normalized = protoPriorityToString(existing)
  if (normalized !== 'MEDIUM') return normalized
  if (totalPrice >= PRIORITY_THRESHOLDS.HIGH) return 'HIGH'
  if (totalPrice >= PRIORITY_THRESHOLDS.MEDIUM) return 'MEDIUM'
  return 'LOW'
}
