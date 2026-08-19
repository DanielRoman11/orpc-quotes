export interface PaginationParams {
  page?: number | null
  limit?: number | null
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNext: boolean
  hasPrev: boolean
}

const DEFAULT_PAGE = 1
const DEFAULT_LIMIT = 20
const MAX_LIMIT = 100

function clamp(value: unknown, fallback: number, min: number, max: number): number {
  const numeric = typeof value === 'number' && Number.isFinite(value) ? Math.floor(value) : NaN
  if (Number.isNaN(numeric)) return fallback
  return Math.min(max, Math.max(min, numeric))
}

export function paginate<T>(
  input: PaginationParams,
  result: T[],
  defaults: PaginationParams = {},
): { data: T[]; pagination: PaginationMeta } {
  const page = clamp(input?.page ?? defaults.page, DEFAULT_PAGE, 1, Number.MAX_SAFE_INTEGER)
  const limit = clamp(input?.limit ?? defaults.limit, DEFAULT_LIMIT, 1, MAX_LIMIT)
  const total = result.length
  const totalPages = Math.ceil(total / limit)
  return {
    data: result.slice((page - 1) * limit, page * limit),
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  }
}
