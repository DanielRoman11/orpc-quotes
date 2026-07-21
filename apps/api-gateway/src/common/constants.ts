export const EXCHANGE_RATES_TO_COP: Record<string, number> = {
  USD: 4000,
  EUR: 4500,
  COP: 1,
}

export const PRIORITY_THRESHOLDS = {
  HIGH: 10_000_000,
  MEDIUM: 5_000_000,
}

export const QUOTE_DEFAULTS = {
  EXPIRE_DAYS: 15,
  PAGINATION_PAGE: 1,
  PAGINATION_LIMIT: 10,
}
