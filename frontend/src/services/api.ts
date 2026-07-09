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

// ── Normalise paginated response ──────────────────────────────────────────────
// Backend may return { items, total, page, page_size } or { data, total, page, page_size }
export function normalisePage<T>(raw: unknown): PaginatedResponse<T> {
  const r = raw as Record<string, unknown>
  const items = (r.items ?? r.data ?? r.results ?? []) as T[]
  const total = (r.total ?? r.count ?? items.length) as number
  const page = (r.page ?? 1) as number
  const page_size = (r.page_size ?? r.limit ?? items.length) as number
  const total_pages = (r.total_pages ?? Math.ceil(total / (page_size || 1))) as number
  return { data: items, total, page, page_size, total_pages }
}

export function buildParams(params: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== 'All')
  )
}
