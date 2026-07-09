import { api, normalisePage, buildParams, asArray } from './api'
import type { SalesOrder, SalesOrderListParams, PaginatedResponse, AiInsight } from '../types'

const emptyPage = (params: SalesOrderListParams = {}): PaginatedResponse<SalesOrder> => ({
  data: [],
  total: 0,
  page: params.page ?? 1,
  page_size: params.page_size ?? 10,
  total_pages: 1,
})

export const ordersService = {
  list: async (params: SalesOrderListParams = {}): Promise<PaginatedResponse<SalesOrder>> => {
    try {
      const res = await api.get('/orders/', { params: buildParams(params) })
      return normalisePage<SalesOrder>(res.data)
    } catch {
      return emptyPage(params)
    }
  },
  get: async (id: string): Promise<SalesOrder> => {
    return (await api.get(`/orders/${id}`)).data
  },
  getInsights: async (): Promise<AiInsight[]> => {
    try {
      return asArray<AiInsight>((await api.get('/orders/insights')).data)
    } catch {
      return []
    }
  },
}
