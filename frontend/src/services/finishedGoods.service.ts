import { api, normalisePage, buildParams, asArray } from './api'
import type { FinishedGoods, FinishedGoodsListParams, PaginatedResponse, AiInsight } from '../types'

const emptyPage = (params: FinishedGoodsListParams = {}): PaginatedResponse<FinishedGoods> => ({
  data: [],
  total: 0,
  page: params.page ?? 1,
  page_size: params.page_size ?? 10,
  total_pages: 1,
})

export const finishedGoodsService = {
  list: async (params: FinishedGoodsListParams = {}): Promise<PaginatedResponse<FinishedGoods>> => {
    try {
      const res = await api.get('/finished-goods/', { params: buildParams(params) })
      return normalisePage<FinishedGoods>(res.data)
    } catch {
      return emptyPage(params)
    }
  },
  get: async (id: string): Promise<FinishedGoods> => {
    return (await api.get(`/finished-goods/${id}`)).data
  },
  getInsights: async (): Promise<AiInsight[]> => {
    try {
      return asArray<AiInsight>((await api.get('/finished-goods/insights')).data)
    } catch {
      return []
    }
  },
}
