import BigNumber from 'bignumber.js'

export const EXCHANGE_RATES_TO_COP: Record<string, number> = { USD: 4000, EUR: 4500, COP: 1 }
export const PRIORITY_THRESHOLDS = { HIGH: 10_000_000, MEDIUM: 5_000_000 }
export const QUOTE_DEFAULTS = { EXPIRE_DAYS: 15, PAGINATION_PAGE: 1, PAGINATION_LIMIT: 10 }

// Proto enums are 1-based: 0=UNSPECIFIED, 1+ = meaningful values
export function protoPriorityToString(p: number): string {
  const map: Record<number, string> = {
    0: 'LOW',
    1: 'LOW',
    2: 'MEDIUM',
    3: 'HIGH',
    4: 'URGENT',
    5: 'CRITICAL',
  }
  return map[p] ?? 'MEDIUM'
}

export function protoCurrencyToString(c: number): string {
  const map: Record<number, string> = { 0: 'COP', 1: 'COP', 2: 'USD', 3: 'EUR' }
  return map[c] ?? 'COP'
}

export function protoStatusToString(s: number): string {
  const map: Record<number, string> = {
    0: 'DRAFT',
    1: 'DRAFT',
    2: 'UNDER_REVIEW',
    3: 'SENT',
    4: 'VIEWED',
    5: 'IN_NEGOTIATION',
    6: 'APPROVED',
    7: 'REJECTED',
    8: 'EXPIRED',
    9: 'CANCELLED',
  }
  return map[s] ?? 'DRAFT'
}

export function protoCalculationTypeToString(c: number): string {
  const map: Record<number, string> = { 0: 'PERCENTAGE', 1: 'PERCENTAGE', 2: 'FIXED' }
  return map[c] ?? 'PERCENTAGE'
}

export function protoAdjustmentTypeToString(t: number): string {
  const map: Record<number, string> = { 0: 'DISCOUNT', 1: 'SURCHARGE' }
  return map[t] ?? 'DISCOUNT'
}

export function protoAttachmentTypeToString(t: number): string {
  const map: Record<number, string> = {
    0: 'INVOICE',
    1: 'CALCULATION',
    2: 'QUOTE_ARTIFACT',
    3: 'METADATA',
  }
  return map[t] ?? 'INVOICE'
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
  return new Date(Temporal.Now.instant().add({ days }).toJSON())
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

export function calculatePriority(totalPrice: number, existing?: number | string): string {
  if (existing) {
    const str = typeof existing === 'string' ? existing : protoPriorityToString(existing)
    if (str && str !== 'MEDIUM') return str
  }
  if (totalPrice >= PRIORITY_THRESHOLDS.HIGH) return 'HIGH'
  if (totalPrice >= PRIORITY_THRESHOLDS.MEDIUM) return 'MEDIUM'
  return 'LOW'
}
