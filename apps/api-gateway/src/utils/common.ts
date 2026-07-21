export function formatDateString(date: Date): string {
  return date
    .toLocaleString('es-Co')
    .slice(0, 9)
    .split('/')
    .map((date) => date.padStart(2, '00'))
    .reverse()
    .join('-')
    .replaceAll(',', '')
}

/**
 *
 * @param {string} date In format yyyy-MM-dd
 * @param {number} days
 * @returns {string}
 */
export function addDaysToDate(date: string, days: number): string {
  const dateParts = date.split('-')
  const today = new Date(Number(dateParts[0]), Number(dateParts[1]) - 1, Number(dateParts[2]))
  const result = new Date()
  const dateCalculation = today.getDate() + days

  return formatDateString(new Date(result.setDate(dateCalculation)))
}

export interface PaginationOptions {
  page: number
  limit: number
}

export interface PaginationResult<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
  hasNext: boolean
  hasPrev: boolean
}

export function createPaginationResult<T>(
  data: T[],
  total: number,
  page: number,
  limit: number,
): PaginationResult<T> {
  const totalPages = Math.ceil(total / limit)

  return {
    data,
    total,
    page,
    limit,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  }
}

/**
 * Helper to handle promises without try-catch blocks, similar to Go's error handling.
 * @param promise The promise to handle
 * @returns A promise that resolves to a tuple of [data, error]
 */
export async function to<T, E = Error>(promise: Promise<T>): Promise<[T | null, E | null]> {
  try {
    const data = await promise
    return [data, null]
  } catch (err) {
    return [null, err as E]
  }
}

/**
 * Helper to handle synchronous actions without try-catch blocks.
 * @param action The function to execute
 * @returns A tuple of [data, error]
 */
export function safe<T, E = Error>(action: () => T): [T | null, E | null] {
  try {
    return [action(), null]
  } catch (err) {
    return [null, err as E]
  }
}
