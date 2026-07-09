import { api, normalisePage, buildParams, asArray } from './api'
import type { Buyer, BuyerListParams, PaginatedResponse, AiInsight } from '../types'

const emptyPage = (params: BuyerListParams = {}): PaginatedResponse<Buyer> => ({
  data: [],
  total: 0,
  page: params.page ?? 1,
  page_size: params.page_size ?? 10,
  total_pages: 1,
})

export const buyersService = {
  list: async (params: BuyerListParams = {}): Promise<PaginatedResponse<Buyer>> => {
    try {
      const res = await api.get('/buyers/', { params: buildParams(params) })
      return normalisePage<Buyer>(res.data)
    } catch {
      return emptyPage(params)
    }
  },
  get: async (id: string): Promise<Buyer> => {
    return (await api.get(`/buyers/${id}`)).data
  },
  getInsights: async (): Promise<AiInsight[]> => {
    try {
      return asArray<AiInsight>((await api.get('/buyers/insights')).data)
    } catch {
      return []
    }
  },
}
