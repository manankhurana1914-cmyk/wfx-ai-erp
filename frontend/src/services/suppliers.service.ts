import { api, normalisePage, buildParams, asArray } from './api'
import type { Supplier, SupplierListParams, PaginatedResponse, AiInsight } from '../types'

const emptyPage = (params: SupplierListParams = {}): PaginatedResponse<Supplier> => ({
  data: [],
  total: 0,
  page: params.page ?? 1,
  page_size: params.page_size ?? 10,
  total_pages: 1,
})

export const suppliersService = {
  list: async (params: SupplierListParams = {}): Promise<PaginatedResponse<Supplier>> => {
    try {
      const res = await api.get('/suppliers/', { params: buildParams(params) })
      return normalisePage<Supplier>(res.data)
    } catch {
      return emptyPage(params)
    }
  },
  get: async (id: string): Promise<Supplier> => {
    return (await api.get(`/suppliers/${id}`)).data
  },
  getInsights: async (): Promise<AiInsight[]> => {
    try {
      return asArray<AiInsight>((await api.get('/suppliers/insights')).data)
    } catch {
      return []
    }
  },
}
