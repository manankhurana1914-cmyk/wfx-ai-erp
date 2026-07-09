import axios from 'axios'
import type { PaginatedResponse } from '../types'

const DEFAULT_API_URL = 'https://wfx-ai-erp-production.up.railway.app'
export const API_BASE_URL = (import.meta.env.VITE_API_URL || DEFAULT_API_URL).replace(/\/+$/, '')

export const api = axios.create({
  baseURL: API_BASE_URL,
  // Do not set a global Content-Type so multipart/form-data requests
  // can set their boundary automatically. Individual requests may set
  // headers when needed.
  timeout: 60000,
})

// ── Request interceptor ───────────────────────────────────────────────────────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('wfx_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  console.debug(`[WFX API] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`, config.params ?? '')
  return config
})

// ── Response interceptor ──────────────────────────────────────────────────────
api.interceptors.response.use(
  (res) => {
    console.debug(`[WFX API] ✓ ${res.config.url}`, res.data)
    return res
  },
  (error) => {
    const status = error.response?.status
    const detail = error.response?.data?.detail ?? error.message
    console.error(`[WFX API] ✗ ${error.config?.url} — ${status ?? 'network'}: ${detail}`)
    if (status === 401) {
      localStorage.removeItem('wfx_token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function asArray<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[]
  if (!isRecord(value)) return []

  for (const key of ['items', 'data', 'results', 'rows']) {
    const nested = value[key]
    if (Array.isArray(nested)) return nested as T[]
    if (isRecord(nested)) {
      const nestedItems = asArray<T>(nested)
      if (nestedItems.length > 0) return nestedItems
    }
  }

  return []
}

function asNumber(value: unknown, fallback: number): number {
  const n = Number(value)
  return Number.isFinite(n) ? n : fallback
}

// ── Normalise paginated response ──────────────────────────────────────────────
// Backend may return { items, total, page, page_size }, { data, total, page_size },
// a nested object such as { data: { items } }, or a plain array.
export function normalisePage<T>(raw: unknown): PaginatedResponse<T> {
  const r = isRecord(raw) ? raw : {}
  const items = asArray<T>(raw)
  const total = asNumber(r.total ?? r.count, items.length)
  const page = asNumber(r.page, 1)
  const page_size = asNumber(r.page_size ?? r.limit, items.length || 10)
  const total_pages = asNumber(r.total_pages, Math.max(1, Math.ceil(total / (page_size || 1))))
  return { data: items, total, page, page_size, total_pages }
}

export function buildParams(params: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== 'All')
  )
}
